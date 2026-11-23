import React, { useState, useRef, useEffect } from 'react';
import { api } from '../lib/api';
import type { ChatMessage } from '../types';
import {
  Send,
  Bot,
  User,
  Sparkles,
  RefreshCw,
  Cpu,
  Trash2,
} from 'lucide-react';

const SUGGESTED_PROMPTS = [
  'มีสินค้าอะไรที่ใกล้หมดสต็อกบ้างในตอนนี้?',
  'ตรวจสอบจำนวนสต็อกของลูกปืนหรือสินค้าทดสอบ',
  'ค้นหารายการสินค้าในหมวดหมู่ที่มีอยู่ในคลัง',
  'มีสินค้าที่สามารถใช้ทดแทนกันได้หรือไม่?',
];

export const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'สวัสดีครับ! ผมคือผู้ช่วยสต็อกสินค้าอัจฉริยะของ Cirrus Marine คุณสามารถสอบถามข้อมูลจำนวนสินค้าคงเหลือ การค้นหาสินค้า หรือตรวจสอบรายการสินค้าใกล้หมดได้เลยครับ',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const messageText = (textToSend ?? input).trim();
    if (!messageText || loading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: messageText,
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setLoading(true);

    // Build history (excluding welcome message if role isn't matched)
    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const response = await api.sendChatMessage(messageText, historyPayload);
      const assistantMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        toolCallsCount: response.toolCallsCount,
        tokensUsed: response.tokensUsed?.totalTokens,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: err instanceof Error ? err.message : 'ขออภัย ระบบขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: 'เริ่มการสนทนาใหม่เรียบร้อยแล้ว สอบถามข้อมูลสต็อกสินค้าได้เลยครับ',
      },
    ]);
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-8.5rem)]">
      {/* Chat Header */}
      <div className="bg-white p-4 rounded-t-2xl border border-slate-200 border-b-0 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-sky-500/20">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <span>Cirrus Marine AI Stock Assistant</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                พร้อมใช้งาน
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              ผู้ช่วยค้นหาสินค้าและตรวจสอบสต็อกด้วย AI Function Calling
            </p>
          </div>
        </div>

        <button
          onClick={handleClearChat}
          title="ล้างประวัติการสนทนา"
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors text-xs flex items-center gap-1.5"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">ล้างแชต</span>
        </button>
      </div>

      {/* Messages Container */}
      <div className="flex-1 bg-slate-100/70 p-4 sm:p-6 overflow-y-auto border-x border-slate-200 space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white shadow-sm ${
                m.role === 'user'
                  ? 'bg-slate-800'
                  : 'bg-gradient-to-br from-sky-500 to-blue-600'
              }`}
            >
              {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-gradient-to-r from-sky-600 to-blue-700 text-white rounded-tr-none'
                  : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none whitespace-pre-wrap'
              }`}
            >
              <div>{m.content}</div>

              {/* Bot Meta Information */}
              {m.role === 'assistant' && (m.toolCallsCount || m.tokensUsed) && (
                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                  {m.toolCallsCount !== undefined && m.toolCallsCount > 0 && (
                    <span className="flex items-center gap-1 text-sky-600 bg-sky-50 px-2 py-0.5 rounded">
                      <Cpu className="w-3 h-3" />
                      เรียกข้อมูล: {m.toolCallsCount} ครั้ง
                    </span>
                  )}
                  {m.tokensUsed !== undefined && (
                    <span>Tokens: {m.tokensUsed}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-sm">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-4 py-3 text-sm text-slate-500 flex items-center gap-2 shadow-sm">
              <RefreshCw className="w-4 h-4 animate-spin text-sky-500" />
              <span>กำลังดึงข้อมูลและประมวลผลคำตอบ...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested chips (when few messages) */}
      {messages.length <= 2 && (
        <div className="bg-white px-4 pt-3 border-x border-slate-200">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>คำถามแนะนำ:</span>
          </div>
          <div className="flex flex-wrap gap-2 pb-1">
            {SUGGESTED_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                className="text-xs bg-slate-50 hover:bg-sky-50 text-slate-700 hover:text-sky-700 px-3 py-1.5 rounded-full border border-slate-200 hover:border-sky-200 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Box Footer */}
      <div className="bg-white p-4 rounded-b-2xl border border-slate-200 border-t-0 shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="พิมพ์คำถามเกี่ยวกับสินค้า เช่น 'มีสินค้าอะไรบ้าง', 'สินค้า BRG-001 เหลือเท่าไหร่'..."
            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-3 bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white rounded-xl shadow-md shadow-sky-600/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
