import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  Trash2,
  ArrowRight,
  LoaderCircle
} from 'lucide-react';

import { API_URL } from '../config/api';

const HELP_CHAT_API = `${API_URL}/ai/help-chat`;

function getCurrentRole() {
  try {
    const token = localStorage.getItem('civiccare_token');
    const saved = JSON.parse(localStorage.getItem('civiccare_currentUser') || 'null');
    if (!token || !saved?.role) return 'guest';
    return saved.role === 'admin' ? 'admin' : 'user';
  } catch {
    return 'guest';
  }
}

export default function HelpChatbot() {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  useLocation(); // Re-evaluate role on route changes

  const isHindi = i18n.language.startsWith('hi');
  const role = getCurrentRole();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);

  const messagesEndRef = useRef(null);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading]);

  const quickPrompts =
    role === 'admin'
      ? isHindi
        ? [
            'Escalation Alerts कैसे काम करते हैं?',
            'Monthly Reports कैसे डाउनलोड करें?',
            'Department Performance Score क्या है?',
            'Complaint Heatmap कैसे देखें?'
          ]
        : [
            'How do Escalation Alerts work?',
            'How to export Monthly Reports?',
            'What is Department Performance Score?',
            'How does Complaint Heatmap work?'
          ]
      : role === 'user'
        ? isHindi
          ? [
              'नई शिकायत कैसे दर्ज करें?',
              'शिकायत कैसे ट्रैक करें?',
              'Resolved शिकायत Reopen कैसे करें?',
              'Nearby Complaint Alerts क्या हैं?'
            ]
          : [
              'How do I submit a complaint?',
              'How to track & check Before/After?',
              'How to reopen or rate a complaint?',
              'How do Nearby Alerts work?'
            ]
        : isHindi
          ? [
              'नया अकाउंट कैसे बनाएं?',
              'शिकायत कैसे दर्ज करें?',
              'AI Assistant क्या करता है?'
            ]
          : [
              'How do I register and login?',
              'How do I submit a complaint?',
              'What features does CivicCare have?'
            ];

  const welcomeMessage = isHindi
    ? role === 'admin'
      ? 'नमस्ते एडमिन! 👋 मैं CivicCare Help Bot हूँ। शिकायत प्रबंधन, रिपोर्ट्स, हीटमैप या AI टूल्स के बारे में कुछ भी पूछें।'
      : 'नमस्ते! 👋 मैं CivicCare Help Bot हूँ। शिकायत दर्ज करने, ट्रैक करने, या किसी भी फीचर में मदद के लिए पूछें।'
    : role === 'admin'
      ? 'Hello Admin! 👋 I am the CivicCare Help Bot. Ask me anything about managing complaints, reports, heatmap, or AI tools.'
      : 'Hello! 👋 I am the CivicCare Help Bot. Ask me anything about submitting, tracking, or managing complaints.';

  const sendQuestion = async (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    msgCounterRef.current += 1;
    const userMsg = {
      id: `msg-${msgCounterRef.current}-user`,
      sender: 'user',
      text: trimmed
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(HELP_CHAT_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: trimmed,
          role,
          language: isHindi ? 'hi' : 'en'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to reach Help Bot');
      }

      msgCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${msgCounterRef.current}-bot`,
          sender: 'bot',
          text: data.reply,
          actions: Array.isArray(data.actions) ? data.actions : []
        }
      ]);
    } catch {
      msgCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${msgCounterRef.current}-bot-err`,
          sender: 'bot',
          text: isHindi
            ? 'माफ़ कीजिए, अभी सर्वर से संपर्क नहीं हो पा रहा है। कृपया कुछ देर बाद प्रयास करें।'
            : 'Sorry, I could not connect to the help service right now. Please try again shortly.',
          actions: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-3 bottom-20 sm:static sm:inset-auto sm:mb-3 flex h-[min(76dvh,520px)] sm:h-[min(75vh,540px)] w-auto sm:w-[380px] lg:w-[410px] flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-[#C8D9D0] bg-[#FFFDF9] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#355E4B] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-white/15 p-2">
                  <Bot size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-tight">
                    CivicCare Help Bot
                  </h3>
                  <p className="text-[11px] text-green-100 capitalize">
                    {role === 'admin'
                      ? isHindi
                        ? 'एडमिन सहायता मोड'
                        : 'Admin Help Mode'
                      : role === 'user'
                        ? isHindi
                          ? 'नागरिक सहायता मोड'
                          : 'Citizen Help Mode'
                        : isHindi
                          ? 'सहायता केंद्र'
                          : '24x7 Support Assistant'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    title={isHindi ? 'चैट साफ़ करें' : 'Clear chat'}
                    aria-label="Clear chat"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white"
                  >
                    <Trash2 size={17} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title={isHindi ? 'बंद करें' : 'Close help chat'}
                  aria-label="Close help chat"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto bg-[#FFF8EE] p-4 space-y-3">
              {/* Welcome Bubble */}
              <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#E8DCC8] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#513B32] shadow-sm">
                {welcomeMessage}
              </div>

              {/* Quick Suggestions */}
              {messages.length === 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {quickPrompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendQuestion(q)}
                      className="rounded-full border border-[#C8D9D0] bg-[#EAF2ED] px-3 py-1.5 text-[11px] font-semibold text-[#355E4B] transition hover:bg-[#DCE8DF]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                      msg.sender === 'user'
                        ? 'rounded-tr-sm bg-[#355E4B] text-white'
                        : 'rounded-tl-sm border border-[#E8DCC8] bg-white text-[#513B32]'
                    }`}
                  >
                    {msg.text}

                    {msg.actions?.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#EEE3D8] pt-2">
                        {msg.actions.map((act) => (
                          <button
                            key={act.path}
                            type="button"
                            onClick={() => {
                              navigate(act.path);
                              setIsOpen(false);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#EAF2ED] px-2.5 py-1 text-[11px] font-bold text-[#355E4B] hover:bg-[#DCE8DF]"
                          >
                            {act.label}
                            <ArrowRight size={11} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E8DCC8] bg-white px-3.5 py-2 text-xs text-[#806D62]">
                  <LoaderCircle size={14} className="animate-spin text-[#355E4B]" />
                  {isHindi ? 'जवाब लिख रहे हैं...' : 'Typing...'}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#E8DCC8] bg-white p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isHindi ? 'अपना सवाल पूछें...' : 'Ask a question...'
                }
                className="flex-1 min-w-0 rounded-xl border border-[#E8DCC8] bg-[#FFF8EE] px-3.5 py-2.5 text-base sm:text-xs text-[#513B32] outline-none focus:border-[#355E4B]"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send help message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#355E4B] text-white transition hover:bg-[#294A3A] disabled:opacity-50"
              >
                <Send size={17} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close Help Chatbot' : 'Open Help Chatbot'}
        className="ml-auto flex items-center gap-2 rounded-full bg-[#355E4B] px-3.5 py-3 sm:px-4 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-xl transition hover:scale-105 hover:bg-[#294A3A]"
      >
        {isOpen ? <X size={20} /> : <MessageCircle size={20} />}
        <span>
          {isHindi ? 'मदद' : 'Help'}
        </span>
      </button>
    </div>
  );
}
