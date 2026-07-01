// Sistema de eventos customizados para notificar mudanças entre componentes

class EventManager {
  private listeners: Map<string, Set<Function>> = new Map()

  // Adicionar listener para um evento
  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)
  }

  // Remover listener
  off(event: string, callback: Function) {
    const eventListeners = this.listeners.get(event)
    if (eventListeners) {
      eventListeners.delete(callback)
    }
  }

  // Emitir evento
  emit(event: string, data?: any) {
    const eventListeners = this.listeners.get(event)
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          console.error('Erro ao executar callback do evento:', error)
        }
      })
    }
  }

  // Limpar todos os listeners
  clear() {
    this.listeners.clear()
  }
}

// Instância global do gerenciador de eventos
export const eventManager = new EventManager()

// Eventos disponíveis
export const EVENTS = {
  POST_CREATED: 'post_created',
  POST_DELETED: 'post_deleted',
  POST_LIKED: 'post_liked',
  STORY_CREATED: 'story_created',
  STORY_DELETED: 'story_deleted',
  COMMENT_ADDED: 'comment_added',
  COMMENT_DELETED: 'comment_deleted',
} as const
