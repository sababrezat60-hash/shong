import { useEffect, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { AvatarCustomizerPanel } from './components/AvatarCustomizerPanel';
import {
  AlRajhiApp,
  HalfMillionApp,
  JahezApp,
  PhotosApp,
  SettingsApp,
  StcTvApp,
} from './components/ExtraApps';
import { HomeScreen } from './components/HomeScreen';
import { IPhoneFrame } from './components/IPhoneFrame';
import { KickApp } from './components/KickApp';
import { LockScreen } from './components/LockScreen';
import { MessagesApp } from './components/MessagesApp';
import { MISSED_CALLS_DATA, PhoneApp } from './components/PhoneApp';
import { AvatarOverride, WhatsAppApp } from './components/WhatsAppApp';
import { INITIAL_CALLS, INITIAL_CHATS, INITIAL_STATUSES } from './data/chats';
import {
  ALRAJHI_SMS_THREADS,
  BANK_WITHDRAWALS,
  BankWithdrawalItem,
  INITIAL_BANK_BALANCE,
  MAX_WITHDRAWAL_SAR,
  MIN_WITHDRAWAL_SAR,
  PhoneAppId,
  SmsThread,
  formatSar,
} from './data/iphoneApps';
import { ChatMessage, ChatThread } from './types/whatsapp';

type PhoneScreenState = 'lock' | 'home' | PhoneAppId;

export default function App() {
  const [phoneScreen, setPhoneScreen] = useState<PhoneScreenState>('lock');
  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [avatarMap, setAvatarMap] = useState<Record<string, AvatarOverride>>({});
  const [whatsappDarkOverlay, setWhatsappDarkOverlay] = useState(false);
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);

  // Synchronized Al Rajhi Bank & SMS Messages state (strictly capped at 30,000 SAR)
  const [bankBalance, setBankBalance] = useState<number>(INITIAL_BANK_BALANCE);
  const [bankWithdrawals, setBankWithdrawals] =
    useState<BankWithdrawalItem[]>(BANK_WITHDRAWALS);
  const [smsThreads, setSmsThreads] = useState<SmsThread[]>(ALRAJHI_SMS_THREADS);
  const [readSmsThreads, setReadSmsThreads] = useState<Record<string, boolean>>(
    {}
  );
  const [unknownVideoDelivered, setUnknownVideoDelivered] = useState(false);
  const [unknownBannerVisible, setUnknownBannerVisible] = useState(false);
  const [followerMsgDelivered, setFollowerMsgDelivered] = useState(false);
  const [followerBannerVisible, setFollowerBannerVisible] = useState(false);
  const [missedCallsBadgeCount, setMissedCallsBadgeCount] = useState<number>(
    MISSED_CALLS_DATA.length
  );

  useEffect(() => {
    if (phoneScreen !== 'messages' || unknownVideoDelivered) return;

    const timer = window.setTimeout(() => {
      const now = new Date();
      const formattedTime = now.toLocaleTimeString('ar-SA', {
        hour: 'numeric',
        minute: '2-digit',
      });

      const unknownThread: ChatThread = {
        id: 'unknown',
        name: 'شخص مجهول',
        isGroup: false,
        subtitle: 'رقم غير محفوظ',
        lastTime: 'الآن',
        unreadCount: 1,
        defaultAvatarType: 'question',
        messages: [
          {
            id: 'unknown-video-1',
            senderName: 'شخص مجهول',
            side: 'left',
            text: '',
            videoUrl: '/assets/aistudio/16a204d813854db1212be70f7dc65df1_b5d0a8c9.mp4',
            time: formattedTime,
          },
        ],
      };

      setChats((prev) => {
        if (prev.some((c) => c.id === 'unknown')) return prev;
        return [unknownThread, ...prev];
      });
      setUnknownVideoDelivered(true);
      setUnknownBannerVisible(true);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [phoneScreen, unknownVideoDelivered]);

  useEffect(() => {
    if (!unknownBannerVisible) return;
    const hideTimer = window.setTimeout(() => {
      setUnknownBannerVisible(false);
    }, 10000);
    return () => window.clearTimeout(hideTimer);
  }, [unknownBannerVisible]);

  useEffect(() => {
    if (phoneScreen === 'lock' || followerMsgDelivered) return;

    const delay = phoneScreen === 'whatsapp' ? 350 : 1200;
    const timer = window.setTimeout(() => {
      const now = new Date();
      const formattedTime = now.toLocaleTimeString('ar-SA', {
        hour: 'numeric',
        minute: '2-digit',
      });

      const followerThread: ChatThread = {
        id: 'follower',
        name: 'متابع',
        isGroup: false,
        subtitle: 'متابع · رقم غير محفوظ',
        lastTime: 'الآن',
        unreadCount: 1,
        defaultAvatarType: 'question',
        messages: [
          {
            id: 'follower-msg-1',
            senderName: 'متابع',
            side: 'left',
            text: 'احمد متى سكواد المجانين',
            time: formattedTime,
          },
        ],
      };

      setChats((prev) => {
        if (prev.some((c) => c.id === 'follower')) return prev;
        return [followerThread, ...prev];
      });
      setFollowerMsgDelivered(true);
      setFollowerBannerVisible(true);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [phoneScreen, followerMsgDelivered]);

  useEffect(() => {
    if (!followerBannerVisible) return;
    const hideTimer = window.setTimeout(() => {
      setFollowerBannerVisible(false);
    }, 10000);
    return () => window.clearTimeout(hideTimer);
  }, [followerBannerVisible]);

  const handleUpdateAvatar = (chatId: string, override: AvatarOverride) => {
    setAvatarMap((prev) => ({
      ...prev,
      [chatId]: override,
    }));
  };

  const handleResetAvatar = (chatId: string) => {
    setAvatarMap((prev) => {
      const next = { ...prev };
      delete next[chatId];
      return next;
    });
  };

  const handleSendMessage = (chatId: string, text: string) => {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('ar-SA', {
      hour: 'numeric',
      minute: '2-digit',
    });

    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id !== chatId) return chat;
        // Maintain Moataz special side layout: Ahmad is on the left, while in all other chats Ahmad is on the right in green.
        const side = chat.id === 'moataz' ? 'left' : 'right';
        const newMessage: ChatMessage = {
          id: `custom-${Date.now()}`,
          senderName: 'أحمد',
          side,
          text,
          time: formattedTime,
          status: side === 'right' ? 'delivered' : undefined,
        };
        return {
          ...chat,
          lastTime: formattedTime,
          messages: [...chat.messages, newMessage],
        };
      })
    );
  };

  const handleBankWithdrawal = (rawAmount: number) => {
    const amount = Math.min(
      MAX_WITHDRAWAL_SAR,
      Math.max(MIN_WITHDRAWAL_SAR, Math.round(rawAmount * 100) / 100)
    );
    if (amount > bankBalance) return;

    const nextBalance = Math.round((bankBalance - amount) * 100) / 100;
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('ar-SA', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const formattedAmount = `${formatSar(amount)} SAR`;
    const formattedBalance = `${formatSar(nextBalance)} SAR`;

    setBankBalance(nextBalance);

    const newWithdrawal: BankWithdrawalItem = {
      id: `w-${Date.now()}`,
      title: 'سحب نقدي - صراف الراجحي الرياض',
      amount: `-${formatSar(amount)} ر.س`,
      time: `اليوم · ${formattedTime}`,
      card: 'مدى **4821',
    };
    setBankWithdrawals((prev) => [newWithdrawal, ...prev]);

    setSmsThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== 'alrajhi-main') return thread;
        return {
          ...thread,
          preview: `سحب مبلغ مالي: ${formattedAmount} من بطاقة **4821`,
          time: formattedTime,
          unread: true,
          alerts: [
            ...thread.alerts,
            {
              id: `sms-${Date.now()}`,
              title: 'سحب مبلغ مالي',
              amount: formattedAmount,
              cardEnding: '4821',
              location: 'صراف مصرف الراجحي - الرياض',
              balance: formattedBalance,
              time: formattedTime,
              dateLabel: 'اليوم',
              rawText: `سحب مبلغ مالي\nالمبلغ: ${formattedAmount}\nالبطاقة: مدى **4821\nالموقع: صراف مصرف الراجحي - الرياض\nالرصيد المتاح: ${formattedBalance}`,
            },
          ],
        };
      })
    );

    setReadSmsThreads((prev) => {
      const next = { ...prev };
      delete next['alrajhi-main'];
      return next;
    });
  };

  const unreadSmsCount = smsThreads.filter(
    (t) => t.unread && !readSmsThreads[t.id]
  ).length;

  const unreadWhatsAppCount = chats.reduce(
    (sum, chat) => sum + chat.unreadCount,
    0
  );

  const hasCustomMessages =
    chats.length !== INITIAL_CHATS.length ||
    chats.some((chat) => {
      const initial = INITIAL_CHATS.find((c) => c.id === chat.id);
      return !initial || chat.messages.length !== initial.messages.length;
    });

  const handleResetMessages = () => {
    setChats(INITIAL_CHATS);
    setUnknownVideoDelivered(false);
    setUnknownBannerVisible(false);
    setFollowerMsgDelivered(false);
    setFollowerBannerVisible(false);
    if (activeChatId === 'unknown' || activeChatId === 'follower') {
      setActiveChatId(null);
    }
  };

  const handleSelectChat = (chatId: string | null) => {
    setActiveChatId(chatId);
    if (chatId) {
      setChats((prev) =>
        prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
      );
      if (chatId === 'unknown') {
        setUnknownBannerVisible(false);
      }
      if (chatId === 'follower') {
        setFollowerBannerVisible(false);
      }
    }
  };

  const handleSelectChatFromAnywhere = (chatId: string | null) => {
    handleSelectChat(chatId);
    if (chatId !== null) {
      setPhoneScreen('whatsapp');
    } else if (phoneScreen !== 'whatsapp') {
      setPhoneScreen('whatsapp');
    }
  };

  const handleReturnHome = () => {
    setWhatsappDarkOverlay(false);
    setPhoneScreen('home');
  };

  const handleNavigateScreen = (
    screen: 'lock' | 'home' | 'messages' | 'whatsapp' | 'kick' | 'phone'
  ) => {
    setWhatsappDarkOverlay(false);
    if (screen === 'whatsapp') {
      setActiveChatId(null);
    }
    setPhoneScreen(screen);
  };

  const isDarkStatusBar =
    phoneScreen === 'lock' ||
    phoneScreen === 'home' ||
    phoneScreen === 'stctv' ||
    phoneScreen === 'kick' ||
    (phoneScreen === 'whatsapp' && whatsappDarkOverlay);

  return (
    <main
      className="min-h-screen w-full bg-[#ECEFF3] text-[#111B21] py-4 sm:py-8 px-4 sm:px-6 lg:px-10 flex items-center justify-center"
      dir="rtl"
    >
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Mobile Quick Controls Trigger */}
        <div className="lg:hidden flex items-center justify-between gap-3 max-w-[392px] w-full mx-auto">
          <div>
            <h1 className="text-[18px] font-bold text-[#111B21]">
              تطبيق جوال شونق ضايع؟
            </h1>
            <p className="text-[12.5px] text-[#54656F]">
              محاكاة جوال أحمد
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileControlsOpen(true)}
            className="flex items-center gap-1.5 bg-white border border-black/[0.08] px-3 py-2 rounded-xl text-[12.5px] font-medium text-[#111B21] shadow-xs shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#008069]" />
            <span>التحكم والصور</span>
          </button>
        </div>

        {/* Primary Focal Anchor: iPhone Frame */}
        <div className="lg:col-span-6 flex justify-center">
          <IPhoneFrame
            darkStatusBar={isDarkStatusBar}
            onHomePress={
              phoneScreen !== 'lock' && phoneScreen !== 'home'
                ? handleReturnHome
                : undefined
            }
          >
            {/* Incoming WhatsApp Push Notification Banners */}
            {(unknownBannerVisible || followerBannerVisible) &&
              phoneScreen !== 'lock' && (
                <div
                  className="absolute top-2 inset-x-2.5 z-50 flex flex-col gap-2"
                  dir="rtl"
                >
                  {followerBannerVisible && (
                    <div className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.22)] p-2.5 flex items-start gap-2.5 animate-in fade-in slide-in-from-top-3 duration-300">
                      <button
                        type="button"
                        onClick={() => handleSelectChatFromAnywhere('follower')}
                        className="flex-1 min-w-0 flex items-center gap-2.5 text-right"
                      >
                        <div className="w-9 h-9 rounded-[10px] bg-gradient-to-b from-[#5DF374] to-[#1EB846] flex items-center justify-center shrink-0 shadow-xs">
                          <svg width="20" height="20" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                            <path
                              d="M16 4C9.37 4 4 9.18 4 15.56c0 2.48.82 4.78 2.22 6.66L4.8 27.2l5.2-1.36A12.2 12.2 0 0 0 16 27.12c6.63 0 12-5.18 12-11.56C28 9.18 22.63 4 16 4Z"
                              stroke="white"
                              strokeWidth="2.4"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M12.4 11.4c-.25-.55-.52-.56-.76-.57h-.65c-.22 0-.58.08-.88.42-.3.34-1.15 1.12-1.15 2.74 0 1.62 1.18 3.18 1.35 3.4.16.22 2.28 3.63 5.62 4.94 2.78 1.09 3.34.87 3.94.82.6-.05 1.94-.79 2.21-1.55.28-.76.28-1.42.2-1.55-.08-.14-.3-.22-.63-.38-.33-.17-1.94-.95-2.24-1.06-.3-.11-.52-.17-.74.16-.22.33-.85 1.06-1.04 1.28-.19.22-.38.25-.71.08-.33-.16-1.4-.51-2.66-1.64-.98-.88-1.65-1.96-1.84-2.29-.2-.33-.02-.51.14-.67.15-.15.33-.38.5-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.58-.08-.16-.72-1.76-.99-2.4Z"
                              fill="white"
                            />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#008069]">
                              واتساب
                            </span>
                            <span className="text-[10.5px] text-[#667781]">
                              الآن
                            </span>
                          </div>
                          <div className="text-[13px] font-bold text-[#111B21] truncate leading-snug">
                            متابع
                          </div>
                          <div className="text-[12px] text-[#54656F] truncate leading-snug">
                            احمد متى سكواد المجانين
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setFollowerBannerVisible(false)}
                        className="w-6 h-6 rounded-full bg-[#F0F2F5] text-[#667781] hover:text-[#111B21] flex items-center justify-center shrink-0"
                        aria-label="إغلاق الإشعار"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {unknownBannerVisible && (
                    <div className="bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.22)] p-2.5 flex items-start gap-2.5 animate-in fade-in slide-in-from-top-3 duration-300">
                      <button
                        type="button"
                        onClick={() => handleSelectChatFromAnywhere('unknown')}
                        className="flex-1 min-w-0 flex items-center gap-2.5 text-right"
                      >
                        <div className="w-9 h-9 rounded-[10px] bg-gradient-to-b from-[#5DF374] to-[#1EB846] flex items-center justify-center shrink-0 shadow-xs">
                          <svg width="20" height="20" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                            <path
                              d="M16 4C9.37 4 4 9.18 4 15.56c0 2.48.82 4.78 2.22 6.66L4.8 27.2l5.2-1.36A12.2 12.2 0 0 0 16 27.12c6.63 0 12-5.18 12-11.56C28 9.18 22.63 4 16 4Z"
                              stroke="white"
                              strokeWidth="2.4"
                              strokeLinejoin="round"
                            />
                            <path
                              d="M12.4 11.4c-.25-.55-.52-.56-.76-.57h-.65c-.22 0-.58.08-.88.42-.3.34-1.15 1.12-1.15 2.74 0 1.62 1.18 3.18 1.35 3.4.16.22 2.28 3.63 5.62 4.94 2.78 1.09 3.34.87 3.94.82.6-.05 1.94-.79 2.21-1.55.28-.76.28-1.42.2-1.55-.08-.14-.3-.22-.63-.38-.33-.17-1.94-.95-2.24-1.06-.3-.11-.52-.17-.74.16-.22.33-.85 1.06-1.04 1.28-.19.22-.38.25-.71.08-.33-.16-1.4-.51-2.66-1.64-.98-.88-1.65-1.96-1.84-2.29-.2-.33-.02-.51.14-.67.15-.15.33-.38.5-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.58-.08-.16-.72-1.76-.99-2.4Z"
                              fill="white"
                            />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-[#008069]">
                              واتساب
                            </span>
                            <span className="text-[10.5px] text-[#667781]">
                              الآن
                            </span>
                          </div>
                          <div className="text-[13px] font-bold text-[#111B21] truncate leading-snug">
                            شخص مجهول
                          </div>
                          <div className="text-[12px] text-[#54656F] truncate leading-snug">
                            🎥 أرسل لك فيديو · اضغط للمشاهدة
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => setUnknownBannerVisible(false)}
                        className="w-6 h-6 rounded-full bg-[#F0F2F5] text-[#667781] hover:text-[#111B21] flex items-center justify-center shrink-0"
                        aria-label="إغلاق الإشعار"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

            {phoneScreen === 'lock' && (
              <LockScreen onUnlock={() => setPhoneScreen('home')} />
            )}

            {phoneScreen === 'home' && (
              <HomeScreen
                onOpenApp={(appId) => {
                  if (appId === 'whatsapp') {
                    setActiveChatId(null);
                  }
                  setPhoneScreen(appId);
                }}
                onLockPhone={() => setPhoneScreen('lock')}
                unreadSmsCount={unreadSmsCount}
                unreadWhatsAppCount={unreadWhatsAppCount}
                missedCallsCount={missedCallsBadgeCount}
              />
            )}

            {phoneScreen === 'whatsapp' && (
              <WhatsAppApp
                chats={chats}
                statuses={INITIAL_STATUSES}
                calls={INITIAL_CALLS}
                activeChatId={activeChatId}
                onSelectChat={handleSelectChat}
                avatarMap={avatarMap}
                onUpdateAvatar={handleUpdateAvatar}
                onResetAvatar={handleResetAvatar}
                onSendMessage={handleSendMessage}
                onDarkOverlayChange={setWhatsappDarkOverlay}
                onReturnHome={handleReturnHome}
              />
            )}

            {phoneScreen === 'messages' && (
              <MessagesApp
                threads={smsThreads}
                readThreadIds={readSmsThreads}
                onMarkThreadRead={(threadId) =>
                  setReadSmsThreads((prev) => ({ ...prev, [threadId]: true }))
                }
                onMarkAllRead={() => {
                  const allRead: Record<string, boolean> = {};
                  smsThreads.forEach((t) => {
                    allRead[t.id] = true;
                  });
                  setReadSmsThreads(allRead);
                }}
                onReturnHome={handleReturnHome}
              />
            )}

            {phoneScreen === 'jahez' && (
              <JahezApp onReturnHome={handleReturnHome} />
            )}

            {phoneScreen === 'stctv' && (
              <StcTvApp onReturnHome={handleReturnHome} />
            )}

            {phoneScreen === 'alrajhi' && (
              <AlRajhiApp
                balance={bankBalance}
                withdrawals={bankWithdrawals}
                onWithdraw={handleBankWithdrawal}
                onOpenMessages={() => setPhoneScreen('messages')}
                onReturnHome={handleReturnHome}
              />
            )}

            {phoneScreen === 'halfmillion' && (
              <HalfMillionApp onReturnHome={handleReturnHome} />
            )}

            {phoneScreen === 'photos' && (
              <PhotosApp onReturnHome={handleReturnHome} avatarMap={avatarMap} />
            )}

            {phoneScreen === 'settings' && (
              <SettingsApp
                onReturnHome={handleReturnHome}
                onLockPhone={() => setPhoneScreen('lock')}
              />
            )}

            {phoneScreen === 'kick' && (
              <KickApp onReturnHome={handleReturnHome} />
            )}

            {phoneScreen === 'phone' && (
              <PhoneApp
                onReturnHome={handleReturnHome}
                missedBadgeCount={missedCallsBadgeCount}
                onClearMissedBadge={() => setMissedCallsBadgeCount(0)}
              />
            )}
          </IPhoneFrame>
        </div>

        {/* Desktop Companion Panel */}
        <div className="hidden lg:block lg:col-span-6">
          <AvatarCustomizerPanel
            chats={chats}
            activeChatId={phoneScreen === 'whatsapp' ? activeChatId : null}
            onSelectChat={handleSelectChatFromAnywhere}
            avatarMap={avatarMap}
            onUpdateAvatar={handleUpdateAvatar}
            onResetAvatar={handleResetAvatar}
            hasCustomMessages={hasCustomMessages}
            onResetMessages={handleResetMessages}
            currentScreen={phoneScreen}
            onNavigateScreen={handleNavigateScreen}
          />
        </div>
      </div>

      {/* Mobile Drawer for Avatar Customization & Screen Switching */}
      {mobileControlsOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#ECEFF3] w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 py-3 bg-white border-b border-black/[0.07] flex items-center justify-between">
              <span className="text-[15px] font-bold text-[#111B21]">
                التنقل وتخصيص الصور
              </span>
              <button
                type="button"
                onClick={() => setMobileControlsOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F0F2F5] flex items-center justify-center text-[#54656F]"
                aria-label="إغلاق"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto">
              <AvatarCustomizerPanel
                chats={chats}
                activeChatId={phoneScreen === 'whatsapp' ? activeChatId : null}
                onSelectChat={(id) => {
                  handleSelectChatFromAnywhere(id);
                  setMobileControlsOpen(false);
                }}
                avatarMap={avatarMap}
                onUpdateAvatar={handleUpdateAvatar}
                onResetAvatar={handleResetAvatar}
                hasCustomMessages={hasCustomMessages}
                onResetMessages={handleResetMessages}
                currentScreen={phoneScreen}
                onNavigateScreen={(scr) => {
                  handleNavigateScreen(scr);
                  setMobileControlsOpen(false);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
