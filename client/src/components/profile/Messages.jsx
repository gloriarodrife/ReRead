import { useEffect, useState } from 'react';
import { fetchMessageThreads, sendMessageApi } from '../../services/api.js';

export default function Messages({ onCountChange }) {
  const [threads, setThreads] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchMessageThreads()
      .then((data) => {
        if (!active) return;
        setThreads(data);
        setSelectedIndex(0);
        if (onCountChange) {
          onCountChange(data.length);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Could not load messages.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [onCountChange]);

  const activeThread = threads[selectedIndex] || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeThread || sending) return;

    const currentIdx = selectedIndex;
    const optimisticMsg = {
      id: `temp-${Date.now()}`,
      sender: 'me',
      text,
    };

    setDraft('');
    setSending(true);
    setError('');

    setThreads((prev) =>
      prev.map((item, idx) =>
        idx === currentIdx
          ? { ...item, messages: [...(item.messages || []), optimisticMsg] }
          : item
      )
    );

    try {
      const saved = await sendMessageApi({
        recipientId: activeThread.recipient_id ?? activeThread.user_id,
        bookId: activeThread.book_id ?? null,
        message: text,
      });

      setThreads((prev) =>
        prev.map((item, idx) => {
          if (idx !== currentIdx) return item;
          return {
            ...item,
            messages: (item.messages || []).map((m) =>
              m.id === optimisticMsg.id ? { ...m, id: saved.id ?? m.id } : m
            ),
          };
        })
      );
    } catch (err) {
      setError(err.message || 'Message could not be saved.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="section-header" aria-label="Messages">
      <h2>Messages</h2>

      {error && (
        <div className="listings-empty" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="listings-grid">
          <div className="listing-placeholder" />
          <div className="listing-placeholder" />
        </div>
      ) : threads.length === 0 ? (
        <div className="listings-empty">No messages yet.</div>
      ) : (
        <div className="messages-layout">
          <aside className="chat-sidebar" aria-label="Conversations">
            {threads.map((thread, idx) => {
              const isActive = idx === selectedIndex;
              return (
                <button
                  key={thread.id ?? idx}
                  type="button"
                  className={`chat-thread-btn ${isActive ? 'active' : ''}`}
                  onClick={() => setSelectedIndex(idx)}
                >
                  <strong>{thread.partner_name}</strong>
                  <span>{thread.book_title}</span>
                </button>
              );
            })}
          </aside>

          <div className="chat-window">
            {activeThread && (
              <>
                <div className="chat-window-header">
                  <strong>{activeThread.partner_name}</strong> — {activeThread.book_title}
                </div>

                <div className="chat-messages-box">
                  {(activeThread.messages || []).map((msg) => (
                    <div
                      key={msg.id}
                      className={`chat-bubble ${msg.sender === 'me' ? 'me' : 'them'}`}
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>

                <form className="chat-input-form" onSubmit={handleSubmit}>
                  <input
                    type="text"
                    placeholder="Write a message..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={sending || !draft.trim()}
                  >
                    {sending ? 'Sending...' : 'Send'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}