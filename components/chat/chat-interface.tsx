"use client"

import { useState } from "react"
import { ConversationsList } from "./conversations-list"
import { ChatWindow } from "./chat-window"

interface ChatInterfaceProps {
  currentUserId: string
}

export function ChatInterface({ currentUserId }: ChatInterfaceProps) {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)

  return (
    <div className="h-full flex">
      {/* Conversations List */}
      <div className="w-96 bg-gray-900 border-r border-gray-800 flex-shrink-0">
        <ConversationsList
          currentUserId={currentUserId}
          selectedConversation={selectedConversation}
          onSelectConversation={setSelectedConversation}
        />
      </div>

      {/* Chat Window */}
      <div className="flex-1 bg-black min-w-0">
        {selectedConversation ? (
          <ChatWindow conversationId={selectedConversation} currentUserId={currentUserId} />
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <h3 className="text-white text-lg font-medium mb-2">Selecione uma conversa</h3>
              <p className="text-gray-400 text-sm">Escolha uma conversa da lista para começar a conversar</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
