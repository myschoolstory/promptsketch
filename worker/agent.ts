import { Agent } from 'agents';
import type { Env } from './core-utils';
import type { ChatState, MessageContent } from './types';
import { ChatHandler } from './chat';
import { API_RESPONSES } from './config';
import { createMessage, createStreamResponse, createEncoder } from './utils';
export class ChatAgent extends Agent<Env, ChatState> {
  private chatHandler?: ChatHandler;
  initialState: ChatState = {
    messages: [],
    sessionId: crypto.randomUUID(),
    isProcessing: false,
    model: '@cf/meta/llama-4-scout-17b-16e-instruct'
  };
  async onStart(): Promise<void> {
    this.chatHandler = new ChatHandler(
      this.env.CF_AI_BASE_URL,
      this.env.CF_AI_API_KEY,
      this.state.model
    );
  }
  async onRequest(request: Request): Promise<Response> {
    try {
      const url = new URL(request.url);
      const method = request.method;
      if (method === 'GET' && url.pathname === '/messages') return this.handleGetMessages();
      if (method === 'POST' && url.pathname === '/chat') return this.handleChatMessage(await request.json());
      if (method === 'DELETE' && url.pathname === '/clear') return this.handleClearMessages();
      if (method === 'POST' && url.pathname === '/model') return this.handleModelUpdate(await request.json());
      return Response.json({ success: false, error: API_RESPONSES.NOT_FOUND }, { status: 404 });
    } catch (error) {
      return Response.json({ success: false, error: API_RESPONSES.INTERNAL_ERROR }, { status: 500 });
    }
  }
  private handleGetMessages(): Response {
    return Response.json({ success: true, data: this.state });
  }
  private async handleChatMessage(body: { message?: string; image?: string; model?: string; stream?: boolean }): Promise<Response> {
    const { message, image, model, stream } = body;
    // Update model if requested
    const targetModel = model || this.state.model;
    if (targetModel !== this.state.model) {
      this.setState({ ...this.state, model: targetModel });
      this.chatHandler?.updateModel(targetModel);
    }
    let content: MessageContent;
    if (image) {
      content = [
        { 
          type: 'text', 
          text: message || 'Analyze this image with your Llama-4 vision capabilities. Provide a prompt engineering masterpiece: describe lighting, brushwork, medium, and atmospheric depth for a high-end AI art generator like Flux or Midjourney.' 
        },
        { type: 'image_url', image_url: { url: image } }
      ];
    } else {
      content = message || '';
    }
    const userMessage = createMessage('user', content);
    this.setState({
      ...this.state,
      messages: [...this.state.messages, userMessage],
      isProcessing: true
    });
    try {
      if (!this.chatHandler) throw new Error('Handler not ready');
      // Ensure ChatHandler is using current model
      this.chatHandler.updateModel(this.state.model);
      if (stream) {
        const { readable, writable } = new TransformStream();
        const writer = writable.getWriter();
        const encoder = createEncoder();
        (async () => {
          try {
            this.setState({ ...this.state, streamingMessage: '' });
            const response = await this.chatHandler!.processMessage(
              content,
              this.state.messages,
              (chunk) => {
                const currentStream = (this.state.streamingMessage || '') + chunk;
                this.setState({
                  ...this.state,
                  streamingMessage: currentStream
                });
                writer.write(encoder.encode(chunk));
              }
            );
            const assistantMsg = createMessage('assistant', response.content, response.toolCalls);
            this.setState({
              ...this.state,
              messages: [...this.state.messages, assistantMsg],
              isProcessing: false,
              streamingMessage: ''
            });
          } catch (e) {
            console.error('Streaming error:', e);
            writer.write(encoder.encode('The ink is running dry... (Error processing request)'));
            this.setState({ ...this.state, isProcessing: false, streamingMessage: '' });
          } finally {
            writer.close();
          }
        })();
        return createStreamResponse(readable);
      }
      const response = await this.chatHandler.processMessage(content, this.state.messages);
      const assistantMsg = createMessage('assistant', response.content, response.toolCalls);
      this.setState({
        ...this.state,
        messages: [...this.state.messages, assistantMsg],
        isProcessing: false
      });
      return Response.json({ success: true, data: this.state });
    } catch (error) {
      this.setState({ ...this.state, isProcessing: false });
      return Response.json({ success: false, error: API_RESPONSES.PROCESSING_ERROR }, { status: 500 });
    }
  }
  private handleClearMessages(): Response {
    this.setState({ ...this.state, messages: [] });
    return Response.json({ success: true, data: this.state });
  }
  private handleModelUpdate(body: { model: string }): Response {
    this.setState({ ...this.state, model: body.model });
    this.chatHandler?.updateModel(body.model);
    return Response.json({ success: true, data: this.state });
  }
}