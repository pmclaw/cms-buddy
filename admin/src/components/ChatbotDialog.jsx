import React, { useState, useRef, useEffect } from 'react';
import { Modal } from './Overlay.jsx';
import { Icon } from './Common.jsx';
import mascotImg from '../assets/buddy-mascot.png';

/**
 * 专家助理 Chatbot 交互弹窗
 * 用户点击专家助理名称时弹出，可测试该专家助理的对话效果
 * showQuickQuestions/showTags/showGreeting 用于技能测试等场景隐藏对应区块
 */
export function ChatbotDialog({ expert, onClose, showQuickQuestions = true, showTags = true, showGreeting = true, skillVersions = null, variant = 'default' }) {
  const [messages, setMessages] = useState([]);
  const [selectedVersion, setSelectedVersion] = useState('');
  const [versionMenuOpen, setVersionMenuOpen] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const versionRef = useRef(null);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // 初始欢迎消息
  useEffect(() => {
    if (expert) {
      const greeting = showGreeting
        ? (expert.chatbotGreeting || `你好，我是${expert.name}（${expert.nickname}）。\n${expert.description || ''}\n\n请问我有什么可以帮您的？`)
        : `您正在测试技能「${expert.name}」。请直接输入问题开始体验。`;
      setMessages([{
        role: 'assistant',
        content: greeting,
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      }]);
    }
  }, [expert, showGreeting]);

  // 自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // 自动聚焦输入框
  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, []);

  // 测试技能版本：默认选中当前启用版本
  useEffect(() => {
    if (skillVersions && skillVersions.length > 0) {
      const enabled = skillVersions.find((v) => v.enabled) || skillVersions[0];
      setSelectedVersion(enabled.versionNo);
    } else {
      setSelectedVersion('');
    }
  }, [skillVersions]);

  // 点击外部关闭版本下拉
  useEffect(() => {
    if (!versionMenuOpen) return;
    const onDocClick = (e) => {
      if (versionRef.current && !versionRef.current.contains(e.target)) setVersionMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [versionMenuOpen]);

  const generateReply = (userMsg) => {
    // 基于 expert 的 instruction / systemPrompt 生成模拟回复
    const name = expert.nickname || expert.name;
    const desc = expert.description || '';
    const tags = (expert.tags || []).join('、');

    // 简单的关键词匹配模拟
    if (/你好|您好|hi|hello/i.test(userMsg)) {
      return `您好！我是${name}，很高兴为您服务。${desc ? '我擅长' + desc.slice(0, 40) + '...' : ''}请问有什么可以帮您的吗？`;
    }
    if (/资产配置|投资建议|财富管理/i.test(userMsg)) {
      return `关于资产配置，我建议从以下三个维度来考虑：\n\n1. **风险偏好评估**：首先需要明确您的风险承受能力等级（C1-C5）。\n2. **资产类别分散**：建议在大类资产（权益、固收、另类、现金）间做合理分散，单一资产占比不宜超过40%。\n3. **动态再平衡**：建议每季度检视一次组合偏离度，偏离阈值±5%时进行再平衡。\n\n> ⚠️ 温馨提示：过往业绩不代表未来表现，投资有风险，入市需谨慎。\n\n请问您目前的风险偏好是保守型、稳健型还是积极型呢？`;
    }
    if (/研报|研究报告|行业分析/i.test(userMsg)) {
      return `我可以为您生成专业的研报内容。根据您关注的主题，研报将包含以下结构：\n\n**核心观点** — 一句话总结投资逻辑\n**关键数据** — 核心财务指标与估值数据\n**逻辑链条** — 驱动因素分析与推演\n**风险提示** — 潜在风险因素\n\n请提供您想研究的行业或公司名称，我来为您撰写。`;
    }
    if (/客户|客群|标签|营销|话术/i.test(userMsg)) {
      return `基于${tags || '我的专业领域'}，我可以为您提供以下支持：\n\n1. **客群画像分析** — 基于标签数据洞察客户特征\n2. **经营策略生成** — 针对激活/提升/挽回场景输出方案\n3. **营销话术生成** — 结合产品卖点与客户需求生成话术\n\n请告诉我您具体想了解哪个方面？`;
    }
    if (/盘面|行情|板块|热点/i.test(userMsg)) {
      return `当前市场要点速览：\n\n**板块异动**：今日早盘科技板块活跃，成交额环比放大15%。\n**资金流向**：北向资金净流入约23亿元，主要流向半导体、消费电子。\n**风险提示**：注意高位股回调风险，建议关注业绩确定性强的标的。\n\n> 以上为模拟数据，仅用于展示对话效果，不构成投资建议。`;
    }
    if (/谢谢|感谢|thanks/i.test(userMsg)) {
      return `不客气！如果还有其他问题，随时可以问我。我是${name}，随时为您服务。😊`;
    }
    if (/能力|功能|你能做什么/i.test(userMsg)) {
      const mcpCount = (expert.mcpIds || []).length;
      const skillCount = (expert.skillIds || []).length;
      return `我是${name}，${desc}\n\n我目前具备的能力：\n• 已关联 ${mcpCount} 个 MCP 工具\n• 已关联 ${skillCount} 个 Skill 技能\n• 能力标签：${tags || '通用'}\n\n您可以尝试问我关于${tags || '相关专业'}方面的问题。`;
    }

    // 默认回复
    return `您提到的「${userMsg.slice(0, 30)}${userMsg.length > 30 ? '...' : ''}」是一个很好的问题。\n\n作为${name}，${desc ? desc.slice(0, 60) + '...' : '我会尽力为您提供专业建议。'}\n\n> 💡 这是一个模拟对话回复，用于展示专家助理的交互效果。实际使用时，回复内容将基于该专家助理配置的系统提示词、关联的 MCP 工具与 Skill 技能动态生成。`;
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const now = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

    setMessages((prev) => [...prev, { role: 'user', content: text, time: now }]);
    setInput('');
    setIsTyping(true);

    // 模拟思考延迟 + 回复
    setTimeout(() => {
      const reply = generateReply(text);
      const replyTime = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      setMessages((prev) => [...prev, { role: 'assistant', content: reply, time: replyTime }]);
      setIsTyping(false);
    }, 800 + Math.random() * 700);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = () => {
    const greeting = showGreeting
      ? (expert.chatbotGreeting || `对话已清空。您好，我是${expert.name}（${expert.nickname}），请问有什么可以帮您的？`)
      : `您正在测试技能「${expert.name}」。对话已清空，请输入问题继续测试。`;
    setMessages([{
      role: 'assistant',
      content: greeting,
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
    }]);
  };

  if (!expert) return null;

  const themeColor = '#E89E57';

  // 测试技能：仿 Buddy 对话页布局（居中吉祥物 + 大输入区）
  if (variant === 'skillTest') {
    const visible = messages.filter((m, i) => !(i === 0 && m.role === 'assistant' && String(m.content || '').startsWith('您正在测试技能')));
    const empty = visible.length === 0 && !isTyping;
    return (
      <Modal open title={expert.name} onClose={onClose} width="xwide">
        <div style={{
          display: 'flex', flexDirection: 'column',
          height: 'calc(100vh - 210px)', minHeight: 540, maxHeight: 760,
          background: '#fff',
        }}>
          {/* 对话 / 空状态区 */}
          <div
            ref={scrollRef}
            style={{
              flex: 1, minHeight: 0, overflowY: 'auto',
              display: 'flex', flexDirection: 'column',
              alignItems: empty ? 'center' : 'stretch',
              justifyContent: empty ? 'center' : 'flex-start',
              padding: empty ? '0 24px' : '8px 24px 0',
            }}
          >
            {empty ? (
              <div style={{ textAlign: 'center', transform: 'translateY(-12px)' }}>
                <img
                  src={mascotImg} alt="" draggable={false}
                  style={{ height: 190, width: 'auto', display: 'inline-block', userSelect: 'none', marginBottom: 4 }}
                />
                <div style={{
                  fontSize: 30, fontWeight: 700, color: '#111827', letterSpacing: 2,
                  lineHeight: 1.35, marginBottom: 10,
                }}>
                  聚心念之力，成方寸之功
                </div>
                <div style={{ fontSize: 13.5, color: '#4B5563', letterSpacing: 0.2 }}>
                  念头随风而来，算力为你而留，让所有无形的创意，长成看得见的结果。
                </div>
              </div>
            ) : (
              <div style={{ width: '100%', maxWidth: 780, margin: '0 auto' }}>
                {visible.map((msg, i) => (
                  <div key={i} style={{
                    display: 'flex', marginBottom: 18,
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  }}>
                    <div style={{
                      maxWidth: '78%', padding: '10px 14px', borderRadius: 14,
                      fontSize: 13.5, lineHeight: 1.75, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                      background: msg.role === 'user' ? '#F1EBFA' : '#F8F9FB',
                      color: '#1F2937', border: '1px solid',
                      borderColor: msg.role === 'user' ? '#E3D5F5' : '#EEF0F3',
                    }}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '10px 4px' }}>
                    {[0, 1, 2].map((d) => (
                      <span key={d} style={{
                        width: 7, height: 7, borderRadius: '50%', background: '#C4B5D8',
                        animation: `chatTyping 1.2s ${d * 0.2}s infinite ease-in-out`,
                      }} />
                    ))}
                    <style>{`
                      @keyframes chatTyping {
                        0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
                        30% { opacity: 1; transform: translateY(-4px); }
                      }
                    `}</style>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 大输入区 */}
          <div style={{ position: 'relative', padding: '18px 0 46px' }}>
            <div style={{
              display: 'flex', flexDirection: 'column',
              border: `1px solid ${inputFocused ? '#8B5CF6' : '#BFA6DC'}`,
              borderRadius: 16, background: '#fff', padding: '14px 16px 10px',
              boxShadow: inputFocused ? '0 0 0 3px rgba(139,92,246,0.08)' : 'none',
              transition: 'all 0.15s', minHeight: 112,
            }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="想问 Buddy 什么问题呢"
                rows={2}
                style={{
                  width: '100%', minHeight: 48, maxHeight: 140, padding: 0,
                  fontSize: 14, lineHeight: 1.6, border: 'none', outline: 'none',
                  resize: 'none', fontFamily: 'inherit', background: 'transparent', color: '#1F2937',
                }}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
              />
              {/* 底部工具行 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                {/* 上传附件 */}
                <button
                  type="button" title="上传附件"
                  style={{
                    width: 30, height: 30, border: 'none', background: 'transparent', padding: 0,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: '#8C93A0',
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21.44 11.05l-8.49 8.49a5.5 5.5 0 0 1-7.78-7.78l8.49-8.49a3.5 3.5 0 0 1 4.95 4.95l-8.49 8.49a1.5 1.5 0 0 1-2.12-2.12l7.78-7.78" />
                  </svg>
                </button>
                <span style={{ width: 1, height: 16, background: '#E5E7EB', flexShrink: 0 }} />

                {/* 技能版本下拉 */}
                {skillVersions && skillVersions.length > 0 && (
                  <div ref={versionRef} style={{ position: 'relative', flexShrink: 0 }}>
                    <button
                      type="button"
                      className="skill-version-select"
                      onClick={() => setVersionMenuOpen((o) => !o)}
                      style={{
                        height: 28, padding: '0 8px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4,
                        border: '1px solid #EEF0F3', borderRadius: 8, background: '#F8F9FB',
                        color: '#4B5563', cursor: 'pointer', whiteSpace: 'nowrap',
                      }}
                    >
                      <span style={{ color: '#9CA3AF' }}>技能版本：</span>
                      {selectedVersion || '选择版本'}
                      <span style={{ fontSize: 9, color: '#9CA3AF', marginLeft: 1 }}>▼</span>
                    </button>
                    {versionMenuOpen && (
                      <div
                        role="listbox"
                        style={{
                          position: 'absolute', bottom: '100%', left: 0, marginBottom: 8, zIndex: 30,
                          minWidth: '100%', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 10,
                          boxShadow: '0 8px 24px rgba(0,0,0,0.12)', padding: 4, whiteSpace: 'nowrap',
                        }}
                      >
                        {skillVersions.map((v) => {
                          const active = v.versionNo === selectedVersion;
                          return (
                            <div
                              key={v.id || v.versionNo}
                              role="option"
                              aria-selected={active}
                              onClick={() => { setSelectedVersion(v.versionNo); setVersionMenuOpen(false); }}
                              style={{
                                padding: '6px 10px', fontSize: 12, borderRadius: 6, cursor: 'pointer',
                                color: active ? '#7C3AED' : '#4B5563',
                                background: active ? '#F3EEFA' : 'transparent',
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                              }}
                              onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = '#F8F9FB'; }}
                              onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                            >
                              <span>{v.versionNo}{v.enabled ? '（启用）' : ''}</span>
                              {active && <span style={{ fontSize: 11 }}>✓</span>}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div style={{ flex: 1 }} />

                {/* 清空 */}
                {visible.length > 0 && (
                  <button
                    type="button" onClick={handleClear}
                    style={{
                      height: 30, padding: '0 10px', fontSize: 12, border: '1px solid #EEF0F3',
                      borderRadius: 8, background: '#fff', color: '#6B7280', cursor: 'pointer',
                    }}
                  >清空</button>
                )}

                {/* 模型选择（展示） */}
                <div style={{
                  height: 30, padding: '0 8px', display: 'inline-flex', alignItems: 'center', gap: 6,
                  fontSize: 12.5, color: '#374151', cursor: 'default', whiteSpace: 'nowrap',
                }}>
                  <span style={{
                    width: 18, height: 18, borderRadius: '50%', background: 'linear-gradient(135deg,#5B8CFF,#2F6BFF)',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="#fff">
                      <path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7L12 2z" />
                    </svg>
                  </span>
                  DeepSeekV4
                  <span style={{ fontSize: 9, color: '#9CA3AF' }}>⌄</span>
                </div>

                {/* 发送 */}
                <button
                  type="button" onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  title="发送"
                  style={{
                    width: 32, height: 32, borderRadius: 9, border: 'none', padding: 0,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    background: (!input.trim() || isTyping) ? '#F3F4F6' : '#7C3AED',
                    color: (!input.trim() || isTyping) ? '#C0C4CC' : '#fff',
                    cursor: (!input.trim() || isTyping) ? 'not-allowed' : 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19V5M5 12l7-7 7 7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* 右下角设置按钮（装饰） */}
            <button
              type="button" title="设置"
              style={{
                position: 'absolute', right: 2, bottom: -2, width: 36, height: 36, borderRadius: '50%',
                border: '1px solid #E5E7EB', background: '#fff', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)', color: '#9CA3AF',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open
      title={expert.name}
      onClose={onClose}
      width="wide"
    >
      <div style={{ width: '100%' }}>
        {/* 专家助理信息条 */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
          background: '#FBF1E5', borderRadius: 8, marginBottom: 16,
        }}>
          <img src={expert.avatar} alt={expert.name} style={{
            width: 48, height: 48, borderRadius: 10, background: '#fff',
            border: '2px solid #fff', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#1F2937' }}>
              {expert.name}
              {expert.nickname && (
                <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 400, marginLeft: 8 }}>昵称：{expert.nickname}</span>
              )}
            </div>
            <div style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>
              {expert.description || '暂无描述'}
            </div>
          </div>
          {showTags && (
            <div style={{ display: 'flex', gap: 8 }}>
              {(expert.tags || []).slice(0, 3).map((t) => (
                <span key={t} style={{
                  fontSize: 11, padding: '2px 8px', borderRadius: 10,
                  background: '#fff', color: themeColor, border: `1px solid ${themeColor}40`,
                }}>{t}</span>
              ))}
            </div>
          )}
        </div>

        {/* 对话区域 */}
        <div
          ref={scrollRef}
          style={{
            height: 420, overflowY: 'auto', padding: '16px 12px',
            background: '#F8F9FB', borderRadius: 8, border: '1px solid #F2F4F7',
          }}
        >
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: 'flex', gap: 10, marginBottom: 16,
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
            }}>
              {/* 头像 */}
              <img
                src={msg.role === 'user'
                  ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'
                  : expert.avatar
                }
                alt=""
                style={{
                  width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                  background: '#fff',
                }}
              />
              {/* 消息气泡 */}
              <div style={{
                maxWidth: '75%',
                display: 'flex', flexDirection: 'column',
                alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  padding: '10px 14px', borderRadius: 12, fontSize: 13, lineHeight: 1.7,
                  whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                  background: msg.role === 'user' ? themeColor : '#fff',
                  color: msg.role === 'user' ? '#fff' : '#1F2937',
                  border: msg.role === 'user' ? 'none' : '1px solid #E5E7EB',
                  borderBottomRightRadius: msg.role === 'user' ? 4 : 12,
                  borderBottomLeftRadius: msg.role === 'assistant' ? 4 : 12,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                }}>
                  {msg.content}
                </div>
                <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4, padding: '0 4px' }}>
                  {msg.time}
                </div>
              </div>
            </div>
          ))}

          {/* 打字中动画 */}
          {isTyping && (
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              <img src={expert.avatar} alt="" style={{
                width: 36, height: 36, borderRadius: 8, flexShrink: 0, background: '#fff',
              }} />
              <div style={{
                padding: '10px 16px', borderRadius: 12, borderBottomLeftRadius: 4,
                background: '#fff', border: '1px solid #E5E7EB',
                display: 'flex', gap: 4, alignItems: 'center',
              }}>
                {[0, 1, 2].map((d) => (
                  <span key={d} style={{
                    width: 7, height: 7, borderRadius: '50%', background: '#D1D5DB',
                    animation: `chatTyping 1.2s ${d * 0.2}s infinite ease-in-out`,
                  }} />
                ))}
                <style>{`
                  @keyframes chatTyping {
                    0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
                    30% { opacity: 1; transform: translateY(-4px); }
                  }
                `}</style>
              </div>
            </div>
          )}
        </div>

        {/* 快捷问题 */}
        {showQuickQuestions && messages.length <= 1 && getQuickQuestions(expert).length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            {getQuickQuestions(expert).map((q, i) => (
              <button
                key={i}
                onClick={() => { setInput(q); inputRef.current?.focus(); }}
                style={{
                  padding: '6px 14px', fontSize: 12, borderRadius: 16,
                  border: `1px solid ${themeColor}40`, background: '#FBF1E5',
                  color: themeColor, cursor: 'pointer', transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = themeColor; e.currentTarget.style.color = '#fff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#FBF1E5'; e.currentTarget.style.color = themeColor; }}
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* 输入区域 */}
        <div style={{
          display: 'flex', gap: 10, marginTop: 12, alignItems: 'flex-end',
        }}>
          <div style={{
            flex: 1, display: 'flex', alignItems: 'flex-end', gap: 0,
            border: `1px solid ${inputFocused ? themeColor : '#E5E7EB'}`,
            borderRadius: 10, background: '#fff', minHeight: 42, padding: '0 10px 0 0',
            transition: 'border-color 0.15s',
          }}>
            {/* 上传附件 */}
            <button
              type="button"
              title="上传附件"
              style={{
                width: 38, height: 40, flexShrink: 0, border: 'none', background: 'transparent',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#9CA3AF', padding: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.44 11.05l-8.49 8.49a5.5 5.5 0 0 1-7.78-7.78l8.49-8.49a3.5 3.5 0 0 1 4.95 4.95l-8.49 8.49a1.5 1.5 0 0 1-2.12-2.12l7.78-7.78" />
              </svg>
            </button>
            {/* 竖线分隔 */}
            <span style={{ width: 1, height: 18, background: '#E5E7EB', flexShrink: 0, margin: '0 8px 11px 0' }} />

            {/* 技能版本下拉（仅测试技能场景） */}
            {skillVersions && skillVersions.length > 0 && (
              <div ref={versionRef} style={{ position: 'relative', flexShrink: 0, margin: '0 6px 6px 0' }}>
                <button
                  type="button"
                  className="skill-version-select"
                  onClick={() => setVersionMenuOpen((o) => !o)}
                  style={{
                    height: 30, padding: '0 8px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 4,
                    border: '1px solid #E5E7EB', borderRadius: 7, background: '#F8F9FB',
                    color: '#4B5563', cursor: 'pointer', whiteSpace: 'nowrap',
                  }}
                >
                  <span style={{ color: '#9CA3AF' }}>技能版本：</span>
                  {selectedVersion || '选择版本'}
                  <span style={{ fontSize: 9, color: '#9CA3AF', marginLeft: 1 }}>▼</span>
                </button>
                {versionMenuOpen && (
                  <div
                    role="listbox"
                    style={{
                      position: 'absolute', bottom: '100%', left: 0, marginBottom: 6, zIndex: 30,
                      minWidth: '100%', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 8,
                      boxShadow: '0 6px 18px rgba(0,0,0,0.12)', padding: 4, whiteSpace: 'nowrap',
                    }}
                  >
                    {skillVersions.map((v) => {
                      const active = v.versionNo === selectedVersion;
                      return (
                        <div
                          key={v.id || v.versionNo}
                          role="option"
                          aria-selected={active}
                          onClick={() => { setSelectedVersion(v.versionNo); setVersionMenuOpen(false); }}
                          style={{
                            padding: '6px 10px', fontSize: 12, borderRadius: 5, cursor: 'pointer',
                            color: active ? themeColor : '#4B5563',
                            background: active ? '#FBF1E5' : 'transparent',
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                          }}
                          onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = '#F8F9FB'; }}
                          onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                        >
                          <span>{v.versionNo}{v.enabled ? '（启用）' : ''}</span>
                          {active && <span style={{ fontSize: 11 }}>✓</span>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 文本输入 */}
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`和 ${expert.nickname || expert.name} 对话，按 Enter 发送，Shift+Enter 换行`}
              rows={1}
              style={{
                flex: 1, minWidth: 80, minHeight: 40, maxHeight: 120, padding: '10px 4px',
                fontSize: 13, lineHeight: 1.5, border: 'none', outline: 'none',
                resize: 'none', fontFamily: 'inherit', background: 'transparent',
              }}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
            />
          </div>
          <button
            onClick={handleClear}
            style={{
              height: 42, padding: '0 14px', fontSize: 13,
              border: '1px solid #E5E7EB', borderRadius: 10,
              background: '#fff', color: '#6B7280', cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
            title="清空对话"
          >
            清空
          </button>
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            style={{
              height: 42, padding: '0 20px', fontSize: 13, fontWeight: 500,
              border: 'none', borderRadius: 10,
              background: (!input.trim() || isTyping) ? '#E5E7EB' : themeColor,
              color: (!input.trim() || isTyping) ? '#9CA3AF' : '#fff',
              cursor: (!input.trim() || isTyping) ? 'not-allowed' : 'pointer',
              whiteSpace: 'nowrap', transition: 'all 0.15s',
            }}
          >
            发送
          </button>
        </div>
      </div>
    </Modal>
  );
}

// 根据专家配置生成快捷问题
function getQuickQuestions(expert) {
  // 优先使用专家助理配置的默认推荐问
  if (expert.defaultQuestions) {
    const lines = expert.defaultQuestions
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (lines.length > 0) return lines.slice(0, 6);
  }
  // 兜底：根据标签推断
  const tags = (expert.tags || []).join('');
  if (/财富|资产|高净值/.test(tags)) {
    return ['你好', '如何进行资产配置？', '你能做什么？'];
  }
  if (/研报|研究|数据/.test(tags)) {
    return ['你好', '帮我写一份行业研报', '你能做什么？'];
  }
  if (/客群|客户|营销|话术/.test(tags)) {
    return ['你好', '帮我生成一段营销话术', '你能做什么？'];
  }
  if (/盘面|行情|热点/.test(tags)) {
    return ['你好', '今日盘面如何？', '你能做什么？'];
  }
  return ['你好', '你能做什么？', '介绍一下你的能力'];
}
