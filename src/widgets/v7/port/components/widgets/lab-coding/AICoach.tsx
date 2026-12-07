import React, { useState } from 'react';
import { Bot, Send } from 'lucide-react';

export const AICoach: React.FC = () => {
  const [messages, setMessages] = useState<{sender: 'bot'|'user', text: string}[]>([
    {sender: 'bot', text: 'Hi! I am your Excel coach. Ask me anything!'}
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input) return;
    setMessages([...messages, {sender: 'user', text: input}]);
    // Simple bot response
    setMessages(prev => [...prev, {sender: 'bot', text: 'I understand you are asking about: ' + input}]);
    setInput('');
  };

  return (
    <div className="bg-gray-100 p-4 border rounded shadow w-full max-w-sm">
      <div className="flex items-center gap-2 mb-4">
        <Bot className="text-blue-600" />
        <h3 className="font-bold">AI Excel Coach</h3>
      </div>
      <div className="h-64 overflow-y-auto mb-4 bg-white p-2 rounded border">
        {messages.map((m, i) => (
          <div key={i} className={`mb-2 ${m.sender === 'bot' ? 'text-blue-700' : 'text-gray-900 text-right'}`}>
            {m.text}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input 
          className="flex-grow p-2 border rounded"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
        />
        <button onClick={handleSend} className="p-2 bg-blue-600 text-white rounded"><Send size={20}/></button>
      </div>
    </div>
  );
};
