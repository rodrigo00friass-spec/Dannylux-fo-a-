import React, { useState, useRef } from 'react';
import { ShoppingCart, CheckCircle, Sparkles, Crown, Zap, Shield, Trash2, ArrowRight, Copy, Check, MessageSquare, ExternalLink, User, UserCheck, LogOut, Mail, Users, BookOpen, Star, MessageCircle, Megaphone, Lock, Terminal, ShieldCheck, ShieldAlert, Command, Key, Send, Globe, Share2, Play, Video, Film, Edit3, Save, Tv, HelpCircle, PlayCircle, Upload, FolderUp, FileVideo, CheckCircle2, Loader2, RefreshCw, HardDrive, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PurchaseItem {
  id: string;
  type: 'SPLINTER' | 'SPLINTER ETERNAL';
  name: string;
  price: number;
  timestamp: Date;
}

interface UserProfile {
  email: string;
  name?: string;
  publicId?: string;
  discordNick?: string;
  gameNick?: string;
  isGuest: boolean;
  registeredAt: string;
  isOwner?: boolean;
  isAdmin?: boolean;
}

interface ReviewItem {
  id: string;
  userKey: string;
  userName: string;
  userBadge?: string;
  rating: number; // 1 to 10
  comment: string;
  timestamp: string;
}

interface AnnouncementItem {
  id: string;
  author: string;
  message: string;
  timestamp: string;
}

interface AdminChatMessage {
  id: string;
  author: string;
  badge: string;
  message: string;
  timestamp: string;
}

const STORE_RULES = [
  { id: 1, title: 'Respeto e Integridad', desc: 'Mantén un trato respetuoso hacia el staff y la comunidad en Discord en todo momento.' },
  { id: 2, title: 'Comprobante Oficial', desc: 'Todo pago a axel.friass.mp requiere enviar el comprobante de transferencia original sin editar.' },
  { id: 3, title: 'Reclamos por Ticket', desc: 'Los códigos y entregas se procesan exclusivamente abriendo un ticket en el Discord oficial.' },
  { id: 4, title: 'Uso Personal e Intransferible', desc: 'Los roles y códigos SPLINTER y SPLINTER ETERNAL son de uso personal e intransferible del comprador.' },
  { id: 5, title: 'Política Sin Reembolso', desc: 'Una vez entregado o activado el código del beneficio, no se realizarán devoluciones de dinero.' },
  { id: 6, title: 'Prohibición de Fraude', desc: 'Intentar presentar comprobantes falsos o anulados provocará veto permanente de la tienda.' },
  { id: 7, title: 'Datos de Usuario Correctos', desc: 'Ingresa correctamente tu Nick de Discord y Apodo en el juego al identificarte para evitar retrasos.' },
  { id: 8, title: 'Tiempos de Atención', desc: 'Los tickets se atienden a la brevedad posible. Sé paciente mientras el equipo verifica tu pago.' },
  { id: 9, title: 'Prohibida la Reventa', desc: 'Está estrictamente prohibida la reventa de códigos o beneficios a terceros fuera del sitio oficial.' },
  { id: 10, title: 'Aceptación de Términos', desc: 'Al utilizar este sitio o realizar una compra, aceptas plenamente las 10 reglas de Dinastia Store.' },
];

const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1536861256286208064/u-KEoFQ0I-M-IU134bMAYkmXIVlsuem_SY-xc25uUV3bq0442t87yMxBs8M_3jz8gBx5";

const sendDiscordRegistrationNotification = async (newUser: UserProfile, allUsers: UserProfile[]) => {
  const registeredOnly = allUsers.filter((u) => !u.isGuest);

  const userListText =
    registeredOnly.length > 0
      ? registeredOnly
          .map(
            (u, i) =>
              `${i + 1}. **${u.email}** ${u.name ? `(${u.name})` : ''} ${u.publicId ? `[ID: \`${u.publicId}\`]` : ''} - *${new Date(u.registeredAt).toLocaleDateString('es-AR')}*`
          )
          .join('\n')
      : 'No hay usuarios registrados aún.';

  const payload = {
    username: 'Dinastia Store Bot',
    avatar_url: 'https://i.imgur.com/YhrnqJJ.jpeg',
    embeds: [
      {
        title: newUser.isGuest
          ? `🕵️ ¡NUEVO INVITADO EN DINASTIA STORE! https://dinastia-store.ai.studio/`
          : `👤 ¡NUEVO REGISTRO EN DINASTIA STORE! https://dinastia-store.ai.studio/`,
        description: newUser.isGuest
          ? `Un usuario ha ingresado como **Invitado**.\n🔑 **ID Public:** \`${newUser.publicId || 'No proporcionado'}\`\n💬 **Nick Discord:** \`${newUser.discordNick || 'Sin especificar'}\`\n🎮 **Apodo Juego:** \`${newUser.gameNick || 'Sin especificar'}\``
          : `Un nuevo usuario se ha registrado con el correo **${newUser.email}**.\n🔑 **ID Public:** \`${newUser.publicId || 'No proporcionado'}\``,
        color: newUser.isGuest ? 0x6b7280 : 0x3b82f6,
        fields: [
          {
            name: newUser.isGuest ? '🕵️ Tipo de Cuenta' : '📧 Usuario Registrado',
            value: newUser.isGuest
              ? '🕵️ **Invitado**'
              : `**${newUser.email}** ${newUser.name ? `(${newUser.name})` : ''}`,
            inline: true,
          },
          {
            name: '🔑 ID Public (Haxball)',
            value: newUser.publicId ? `\`${newUser.publicId}\`` : '`No proporcionado`',
            inline: true,
          },
          ...(newUser.isGuest
            ? [
                {
                  name: '💬 Nick de Discord',
                  value: `\`${newUser.discordNick || 'Sin Nick'}\``,
                  inline: true,
                },
                {
                  name: '🎮 Apodo en el Juego',
                  value: `\`${newUser.gameNick || 'Sin Apodo'}\``,
                  inline: true,
                },
              ]
            : []),
          {
            name: '📅 Fecha',
            value: new Date(newUser.registeredAt).toLocaleString('es-AR'),
            inline: true,
          },
          {
            name: `📋 Lista de Usuarios Registrados Totales (${registeredOnly.length})`,
            value: userListText.length > 1024 ? userListText.substring(0, 1020) + '...' : userListText,
            inline: false,
          },
        ],
        footer: {
          text: 'Dinastia Store • By axelto1122 in discord',
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };

  try {
    await fetch(DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error('Error enviando notificación de registro a Discord:', error);
  }
};

const sendDiscordNotification = async (
  item: { type: 'SPLINTER' | 'SPLINTER ETERNAL'; name: string; price: number },
  user?: UserProfile | null
) => {
  const isSplinter = item.type === 'SPLINTER';
  const color = isSplinter ? 0xea580c : 0xbe123c;
  const buyerText =
    user && !user.isGuest
      ? `**${user.email}** ${user.name ? `(${user.name})` : ''}`
      : user?.discordNick
      ? `🕵️ **Invitado** [Discord: \`${user.discordNick}\` | Juego: \`${user.gameNick}\`]`
      : '🕵️ **Invitado**';

  const publicIdText = user?.publicId ? `\`${user.publicId}\`` : '`No proporcionado`';

  const payload = {
    username: "Dinastia Store Bot",
    avatar_url: "https://i.imgur.com/YhrnqJJ.jpeg",
    embeds: [
      {
        title: `🛒 ¡NUEVA COMPRA EN DINASTIA STORE! https://dinastia-storet.ai.studio `,
        description: `El usuario ${buyerText} ha registrado la compra de **${item.name}**.\n🔑 **ID Public:** ${publicIdText}`,
        color: color,
        fields: [
          {
            name: "👤 Comprador",
            value: buyerText,
            inline: true
          },
          {
            name: "🔑 ID Public (Haxball)",
            value: publicIdText,
            inline: true
          },
          {
            name: "📦 Membresía / Plan",
            value: `**${item.type}** (${item.name})`,
            inline: true
          },
          {
            name: "💰 Precio",
            value: `**$${item.price.toLocaleString('es-AR')} PESOS**`,
            inline: true
          },
          {
            name: "💳 Alias Mercado Pago",
            value: "`axel.friass.mp`",
            inline: true
          },
          {
            name: "🎫 Próximos Pasos",
            value: "El cliente va a abrir ticket en el discord para reclamar su codigo.",
            inline: false
          }
        ],
        footer: {
          text: "Dinastia Store • By axelto1122 in discord"
        },
        timestamp: new Date().toISOString()
      }
    ]
  };

  try {
    await fetch(DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    console.error('Error enviando notificación a Discord:', error);
  }
};

const DISCORD_PROMO_WEBHOOK_URL = "https://discord.com/api/webhooks/1536863259171364884/5S6wD-Na5rRf9jRDycq01q1KFUDTNS8-qdBZeeqZWBKYbkENKfHyZ-Na-pcbz9rjIhTP";

const sendDiscordPromoNotification = async (targetWebhookUrl?: string) => {
  const urlToSend = targetWebhookUrl && targetWebhookUrl.trim().length > 0
    ? targetWebhookUrl.trim()
    : DISCORD_PROMO_WEBHOOK_URL;

  const payload = {
    username: "Dinastia Store Bot 📢",
    avatar_url: "https://i.imgur.com/YhrnqJJ.jpeg",
    embeds: [
      {
        title: "🔥 ¡DINASTIA STORE - LA TIENDA OFICIAL ESTÁ ACTIVA! 🛒",
        url: "https://dinastia-store.ai.studio/",
        description: "¡Bienvenidos a **Dinastia Store**! 👑\n\nTe invitamos a ingresar a nuestra tienda oficial para adquirir los mejores rangos y membresías exclusivas para potenciar tu experiencia en el juego.\n\n🌐 **Enlace Oficial de la Tienda:** https://dinastia-store.ai.studio/",
        color: 0xea580c,
        fields: [
          {
            name: "🔥 MEMBRESÍA SPLINTER ($1.000 PESOS / MES)",
            value: "• Multiplicador x2 en stats\n• Comandos exclusivos solo para Splinter\n• Tag solo para Splinter en el Discord y en el Host",
            inline: false
          },
          {
            name: "👑 MEMBRESÍA SPLINTER ETERNAL ($3.000 PESOS)",
            value: "• x3 en Stats\n• Todos los beneficios del splinter pero permanente\n• Más comandos que el splinter normal",
            inline: false
          },
          {
            name: "💳 MÉTODOS DE PAGO Y ALIAS",
            value: "• Alias Mercado Pago: `axel.friass.mp`\n• Transferencias rápidas y seguras",
            inline: true
          },
          {
            name: "🎫 ¿CÓMO ADQUIRIR TU RANGO?",
            value: "1. Visita la tienda: https://dinastia-store.ai.studio/\n2. Selecciona tu plan y transfiere al alias.\n3. Abre un ticket en el Discord Oficial para recibir tu entrega inmediata.",
            inline: false
          },
          {
            name: "⚡ ¡HAZ CLIC Y ENTRA AHORA MISMO!",
            value: "👉 https://dinastia-store.ai.studio/",
            inline: false
          }
        ],
        footer: {
          text: "Dinastia Store Oficial • By axelto1122 in discord"
        },
        timestamp: new Date().toISOString()
      }
    ]
  };

  try {
    const res = await fetch(urlToSend, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch (error) {
    console.error('Error enviando notificación de promoción a Discord:', error);
    return false;
  }
};

const isDirectOrLocalVideo = (url: string): boolean => {
  if (!url) return false;
  if (url.startsWith('/api/tutorial-video') || url.startsWith('blob:') || url.startsWith('data:video')) return true;
  if (url.match(/\.(mp4|webm|ogg|mov|mkv)($|\?)/i)) return true;
  return false;
};

const getEmbedVideoUrl = (url: string): string => {
  if (!url) return '';
  const trimmed = url.trim();
  const ytMatch = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0`;
  }
  return trimmed;
};

export default function App() {
  const [purchases, setPurchases] = useState<PurchaseItem[]>([]);
  const [lastPurchased, setLastPurchased] = useState<'SPLINTER' | 'SPLINTER ETERNAL' | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<{
    type: 'SPLINTER' | 'SPLINTER ETERNAL';
    name: string;
    price: number;
  } | null>(null);
  const [copiedAlias, setCopiedAlias] = useState(false);

  // User Authentication State
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('dinastia_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [allUsers, setAllUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('dinastia_all_users');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [reviews, setReviews] = useState<ReviewItem[]>(() => {
    const saved = localStorage.getItem('dinastia_reviews');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        // ignore
      }
    }
    return [
      {
        id: '1',
        userKey: 'user_axelto1122',
        userName: 'Axelto1122',
        userBadge: 'Owner 👑',
        rating: 10,
        comment: '⭐ ¡Bienvenidos a Dinastia Store! Todos los beneficios SPLINTER y SPLINTER ETERNAL se entregan al instante abriendo ticket en Discord.',
        timestamp: '2026-08-06T04:50:21.321Z',
      },
    ];
  });
  const [reviewRating, setReviewRating] = useState<number>(10);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewError, setReviewError] = useState<string>('');
  const [reviewSuccess, setReviewSuccess] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(() => {
    const saved = localStorage.getItem('dinastia_announcements');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [announcementText, setAnnouncementText] = useState<string>('');
  const [announcementError, setAnnouncementError] = useState<string>('');
  const [announcementSuccess, setAnnouncementSuccess] = useState<string>('');
  const [isPostingAnnouncement, setIsPostingAnnouncement] = useState<boolean>(false);
  const [isManualOwnerMode, setIsManualOwnerMode] = useState<boolean>(false);

  // Admin Chat State (Admins & Owner)
  const [adminMessages, setAdminMessages] = useState<AdminChatMessage[]>(() => {
    const saved = localStorage.getItem('dinastia_admin_messages');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [adminChatText, setAdminChatText] = useState<string>('');
  const [adminChatError, setAdminChatError] = useState<string>('');
  const [isPostingAdminChat, setIsPostingAdminChat] = useState<boolean>(false);
  const [isAdminChatModalOpen, setIsAdminChatModalOpen] = useState<boolean>(false);

  // Command Console State (Owner Only)
  interface CommandLog {
    id: string;
    text: string;
    type: 'info' | 'success' | 'error' | 'cmd';
    time: string;
  }
  const [commandInput, setCommandInput] = useState<string>('');
  const [commandLogs, setCommandLogs] = useState<CommandLog[]>([
    {
      id: '1',
      text: 'Consola de Comandos (Owner) inicializada. Usa /admin dar <email> o administra los usuarios abajo.',
      type: 'info',
      time: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    },
  ]);

  // Fetch persisted users, purchases, reviews, announcements & admin-chat from server on mount & interval
  React.useEffect(() => {
    const fetchAllData = () => {
      fetch('/api/users')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setAllUsers(data);
            localStorage.setItem('dinastia_all_users', JSON.stringify(data));

            // Check if current user is marked as isOwner / isAdmin in server database
            const savedUserRaw = localStorage.getItem('dinastia_user');
            if (savedUserRaw) {
              try {
                const currentU = JSON.parse(savedUserRaw);
                if (currentU && !currentU.isGuest && currentU.email) {
                  const cleanEmail = currentU.email.toLowerCase().trim();
                  const serverMatch = data.find(
                    (u: any) => !u.isGuest && u.email && u.email.toLowerCase().trim() === cleanEmail
                  );
                  if (serverMatch) {
                    let updated = { ...currentU };
                    let changed = false;
                    if (serverMatch.isOwner && !currentU.isOwner) {
                      updated.isOwner = true;
                      changed = true;
                    }
                    if (serverMatch.isAdmin !== currentU.isAdmin) {
                      updated.isAdmin = !!serverMatch.isAdmin;
                      changed = true;
                    }
                    if (changed) {
                      setUser(updated);
                      localStorage.setItem('dinastia_user', JSON.stringify(updated));
                    }
                  }
                }
              } catch (e) {
                console.error(e);
              }
            }
          }
        })
        .catch((err) => console.log('Serving offline users cache:', err));

      fetch('/api/purchases')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            const formatted = data
              .filter((p: any) => p.type !== 'ZENT' && !p.name?.includes('ZENT'))
              .map((p: any) => ({
                ...p,
                timestamp: new Date(p.timestamp),
              }));
            setPurchases(formatted);
          }
        })
        .catch((err) => console.log('Serving offline purchases cache:', err));

      fetch('/api/reviews')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) {
            setReviews(data);
            localStorage.setItem('dinastia_reviews', JSON.stringify(data));
          }
        })
        .catch((err) => console.log('Serving offline reviews cache:', err));

      fetch('/api/announcements')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setAnnouncements(data);
            localStorage.setItem('dinastia_announcements', JSON.stringify(data));
          }
        })
        .catch((err) => console.log('Serving offline announcements cache:', err));

      fetch('/api/admin-chat')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setAdminMessages(data);
            localStorage.setItem('dinastia_admin_messages', JSON.stringify(data));
          }
        })
        .catch((err) => console.log('Serving offline admin chat cache:', err));

      fetch('/api/command-logs')
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) {
            setCommandLogs(data);
          }
        })
        .catch((err) => console.log('Serving offline command logs cache:', err));

      fetch('/api/settings')
        .then((res) => res.json())
        .then((data) => {
          if (data && data.webhookTutorialVideoUrl) {
            setWebhookTutorialVideoUrl(data.webhookTutorialVideoUrl);
            setEditTutorialUrlInput(data.webhookTutorialVideoUrl);
            if (data.webhookTutorialVideoFileName) {
              setUploadedVideoFileName(data.webhookTutorialVideoFileName);
            }
            localStorage.setItem('dinastia_webhook_tutorial_video', data.webhookTutorialVideoUrl);
          }
        })
        .catch((err) => console.log('Serving offline settings cache:', err));
    };

    fetchAllData();
    const interval = setInterval(fetchAllData, 3000);
    return () => clearInterval(interval);
  }, []);

  // Webhook Tutorial Video State (Saved in /data/settings.json and localStorage)
  const [webhookTutorialVideoUrl, setWebhookTutorialVideoUrl] = useState<string>(() => {
    const saved = localStorage.getItem('dinastia_webhook_tutorial_video');
    return saved || 'https://www.youtube.com/watch?v=fKksxz2Gdnc';
  });
  const [uploadedVideoFileName, setUploadedVideoFileName] = useState<string>(() => {
    return localStorage.getItem('dinastia_webhook_tutorial_filename') || '';
  });
  const [isTutorialVideoModalOpen, setIsTutorialVideoModalOpen] = useState(false);
  const [isEditingTutorialUrl, setIsEditingTutorialUrl] = useState(false);
  const [activeTutorialTab, setActiveTutorialTab] = useState<'upload' | 'url'>('upload');
  const [editTutorialUrlInput, setEditTutorialUrlInput] = useState<string>(() => {
    return localStorage.getItem('dinastia_webhook_tutorial_video') || 'https://www.youtube.com/watch?v=fKksxz2Gdnc';
  });
  const [tutorialSaveSuccess, setTutorialSaveSuccess] = useState('');
  const [tutorialSaveError, setTutorialSaveError] = useState('');
  const [isSavingTutorialUrl, setIsSavingTutorialUrl] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isDraggingVideoFile, setIsDraggingVideoFile] = useState(false);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);

  const processVideoFile = async (file: File) => {
    if (!file.type.startsWith('video/') && !file.name.match(/\.(mp4|webm|mov|mkv|avi|m4v)$/i)) {
      setTutorialSaveError('Por favor selecciona un archivo de video válido (.mp4, .webm, .mov, .mkv, etc.).');
      return;
    }

    if (file.size > 250 * 1024 * 1024) {
      setTutorialSaveError('El video supera los 250MB. Te recomendamos comprimirlo o usar formato MP4.');
      return;
    }

    setIsUploadingVideo(true);
    setTutorialSaveError('');
    setTutorialSaveSuccess('');

    // Set local immediate preview so the video is ready right away
    const localBlobUrl = URL.createObjectURL(file);
    setWebhookTutorialVideoUrl(localBlobUrl);
    setUploadedVideoFileName(file.name);

    try {
      // 1. Try High-Performance Binary Stream Upload
      const binaryRes = await fetch('/api/upload-tutorial-video-binary', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'video/mp4',
          'x-file-name': encodeURIComponent(file.name),
        },
        body: file,
      });

      if (binaryRes.ok) {
        const data = await binaryRes.json();
        const serverUrl = data.url || `/api/tutorial-video?t=${Date.now()}`;
        setWebhookTutorialVideoUrl(serverUrl);
        setUploadedVideoFileName(file.name);
        setEditTutorialUrlInput(serverUrl);
        localStorage.setItem('dinastia_webhook_tutorial_video', serverUrl);
        localStorage.setItem('dinastia_webhook_tutorial_filename', file.name);
        setTutorialSaveSuccess(`¡Video "${file.name}" subido y guardado permanentemente en el servidor!`);
        setIsEditingTutorialUrl(false);
        return;
      }

      // 2. Fallback to base64 upload if binary stream is not supported by proxy
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = reader.result as string;
          const res = await fetch('/api/upload-tutorial-video', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              videoBase64: base64Data,
              fileName: file.name,
              mimeType: file.type || 'video/mp4',
            }),
          });

          if (res.ok) {
            const data = await res.json();
            const serverUrl = data.url || `/api/tutorial-video?t=${Date.now()}`;
            setWebhookTutorialVideoUrl(serverUrl);
            setUploadedVideoFileName(file.name);
            setEditTutorialUrlInput(serverUrl);
            localStorage.setItem('dinastia_webhook_tutorial_video', serverUrl);
            localStorage.setItem('dinastia_webhook_tutorial_filename', file.name);
            setTutorialSaveSuccess(`¡Video "${file.name}" cargado y guardado en el servidor!`);
            setIsEditingTutorialUrl(false);
          } else {
            // Keep local playback active
            localStorage.setItem('dinastia_webhook_tutorial_filename', file.name);
            setTutorialSaveSuccess(`¡Video "${file.name}" cargado con éxito en el reproductor!`);
          }
        } catch (err: any) {
          localStorage.setItem('dinastia_webhook_tutorial_filename', file.name);
          setTutorialSaveSuccess(`¡Video "${file.name}" cargado en el reproductor!`);
        } finally {
          setIsUploadingVideo(false);
        }
      };
      reader.onerror = () => {
        setTutorialSaveSuccess(`¡Video "${file.name}" cargado en el reproductor!`);
        setIsUploadingVideo(false);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      console.warn('Fallback to local playback after upload attempt:', err);
      localStorage.setItem('dinastia_webhook_tutorial_filename', file.name);
      setTutorialSaveSuccess(`¡Video "${file.name}" cargado y listo para reproducir!`);
      setIsUploadingVideo(false);
    } finally {
      setIsUploadingVideo(false);
    }
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processVideoFile(file);
  };

  const handleVideoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingVideoFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processVideoFile(file);
    }
  };

  const saveTutorialUrlDirect = async (cleanUrl: string) => {
    setIsSavingTutorialUrl(true);
    setTutorialSaveSuccess('');
    setTutorialSaveError('');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookTutorialVideoUrl: cleanUrl, webhookTutorialVideoFileName: '' }),
      });
      if (res.ok) {
        const data = await res.json();
        const finalUrl = data.settings?.webhookTutorialVideoUrl || cleanUrl;
        setWebhookTutorialVideoUrl(finalUrl);
        setUploadedVideoFileName('');
        localStorage.setItem('dinastia_webhook_tutorial_video', finalUrl);
        localStorage.removeItem('dinastia_webhook_tutorial_filename');
        setTutorialSaveSuccess('¡Video de YouTube agregado y guardado con éxito en el servidor!');
        setIsEditingTutorialUrl(false);
      } else {
        setWebhookTutorialVideoUrl(cleanUrl);
        setUploadedVideoFileName('');
        localStorage.setItem('dinastia_webhook_tutorial_video', cleanUrl);
        localStorage.removeItem('dinastia_webhook_tutorial_filename');
        setTutorialSaveSuccess('Video de YouTube guardado.');
        setIsEditingTutorialUrl(false);
      }
    } catch (err) {
      setWebhookTutorialVideoUrl(cleanUrl);
      setUploadedVideoFileName('');
      localStorage.setItem('dinastia_webhook_tutorial_video', cleanUrl);
      localStorage.removeItem('dinastia_webhook_tutorial_filename');
      setTutorialSaveSuccess('Video guardado localmente.');
      setIsEditingTutorialUrl(false);
    } finally {
      setIsSavingTutorialUrl(false);
    }
  };

  const handleDeleteTutorialVideo = async () => {
    if (!isUserOwner(user)) {
      setTutorialSaveError('Solo el usuario con ROL OWNER tiene permiso para eliminar el video.');
      return;
    }

    if (!confirm('¿Estás seguro de que deseas eliminar el video tutorial actual? El reproductor quedará libre para que agregues otro video o enlace de YouTube.')) {
      return;
    }

    setIsSavingTutorialUrl(true);
    setTutorialSaveSuccess('');
    setTutorialSaveError('');

    try {
      const res = await fetch('/api/delete-tutorial-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        setWebhookTutorialVideoUrl('');
        setUploadedVideoFileName('');
        setEditTutorialUrlInput('');
        localStorage.removeItem('dinastia_webhook_tutorial_video');
        localStorage.removeItem('dinastia_webhook_tutorial_filename');
        setTutorialSaveSuccess('¡Video eliminado con éxito por el Owner! Ahora puedes agregar otro enlace de YouTube o cargar un video nuevo.');
      } else {
        setWebhookTutorialVideoUrl('');
        setUploadedVideoFileName('');
        setEditTutorialUrlInput('');
        localStorage.removeItem('dinastia_webhook_tutorial_video');
        localStorage.removeItem('dinastia_webhook_tutorial_filename');
        setTutorialSaveSuccess('Video eliminado del reproductor.');
      }
    } catch (err: any) {
      setWebhookTutorialVideoUrl('');
      setUploadedVideoFileName('');
      setEditTutorialUrlInput('');
      localStorage.removeItem('dinastia_webhook_tutorial_video');
      localStorage.removeItem('dinastia_webhook_tutorial_filename');
      setTutorialSaveSuccess('Video eliminado localmente.');
    } finally {
      setIsSavingTutorialUrl(false);
    }
  };

  const handleSaveTutorialUrl = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editTutorialUrlInput.trim()) {
      setTutorialSaveError('Por favor ingresa un enlace de video de YouTube o URL válida.');
      return;
    }
    await saveTutorialUrlDirect(editTutorialUrlInput.trim());
  };

  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(!user);
  const [authTab, setAuthTab] = useState<'register' | 'login' | 'guest'>('register');
  
  // Register inputs
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [publicIdInput, setPublicIdInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Login inputs
  const [loginEmailInput, setLoginEmailInput] = useState('');
  const [loginDiscordInput, setLoginDiscordInput] = useState('');
  const [loginGameInput, setLoginGameInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // Guest Registration State
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);
  const [isGuestFormView, setIsGuestFormView] = useState(false);
  const [discordNickInput, setDiscordNickInput] = useState('');
  const [gameNickInput, setGameNickInput] = useState('');
  const [guestError, setGuestError] = useState('');

  // Promotional Webhook State
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [promoWebhookUrl, setPromoWebhookUrl] = useState<string>('');
  const [isSendingPromo, setIsSendingPromo] = useState(false);
  const [promoSuccessMsg, setPromoSuccessMsg] = useState('');
  const [promoErrorMsg, setPromoErrorMsg] = useState('');

  const handleSendStorePromo = async () => {
    if (!promoWebhookUrl.trim()) {
      setPromoErrorMsg('Por favor ingresa la URL de tu Webhook de Discord para enviar la promoción.');
      return;
    }

    setIsSendingPromo(true);
    setPromoSuccessMsg('');
    setPromoErrorMsg('');

    const success = await sendDiscordPromoNotification(promoWebhookUrl);
    if (success) {
      setPromoSuccessMsg('¡Promoción y link de la tienda enviada con éxito a Discord! 🚀');
      setShowToast(true);
      setLastPurchased(null);
    } else {
      setPromoErrorMsg('Error de red o webhook inválido al enviar la promoción a Discord.');
    }
    setIsSendingPromo(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const cleanEmail = loginEmailInput.trim().toLowerCase();
    const cleanDiscord = loginDiscordInput.trim();
    const cleanGame = loginGameInput.trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setLoginError('Por favor ingresa un correo electrónico válido.');
      return;
    }

    if (!cleanDiscord || !cleanGame) {
      setLoginError('Por favor ingresa tu Nick de Discord y tu Apodo en el juego.');
      return;
    }

    // Attempt to refresh users list from server
    let currentUsers = allUsers;
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        currentUsers = data;
        setAllUsers(data);
      }
    } catch (err) {
      console.log('Error buscando usuarios para login:', err);
    }

    // Search for account by email
    const foundUser = currentUsers.find(
      (u) => !u.isGuest && u.email && u.email.toLowerCase().trim() === cleanEmail
    );

    if (!foundUser) {
      setLoginError('La cuenta no existe');
      return;
    }

    // Account exists! Update profile with Discord, Game nick, and Public ID
    const isOwnerByDefault = cleanEmail === 'leofrias7754366@gmail.com' || (foundUser.name && foundUser.name.toLowerCase().includes('axelto1122'));

    const activeUser: UserProfile = {
      ...foundUser,
      discordNick: cleanDiscord,
      gameNick: cleanGame,
      publicId: publicIdInput.trim() || foundUser.publicId,
      isOwner: foundUser.isOwner || isOwnerByDefault,
      isAdmin: foundUser.isAdmin || isOwnerByDefault,
    };

    const updatedAll = currentUsers.map((u) =>
      !u.isGuest && u.email && u.email.toLowerCase().trim() === cleanEmail ? activeUser : u
    );

    setUser(activeUser);
    setAllUsers(updatedAll);

    localStorage.setItem('dinastia_user', JSON.stringify(activeUser));
    localStorage.setItem('dinastia_all_users', JSON.stringify(updatedAll));

    await saveUserToServer(activeUser, updatedAll);

    setIsAuthModalOpen(false);
    setLoginEmailInput('');
    setLoginDiscordInput('');
    setLoginGameInput('');
    setPublicIdInput('');
    setLoginError('');
  };

  const saveUserToServer = async (newUser: UserProfile, currentAllUsers: UserProfile[]) => {
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        setAllUsers(data.users);
        localStorage.setItem('dinastia_all_users', JSON.stringify(data.users));
        return data.users;
      }
    } catch (e) {
      console.error('Error al guardar usuario en servidor:', e);
    }
    return currentAllUsers;
  };

  const handleRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!emailInput || !emailInput.includes('@')) {
      setAuthError('Por favor ingresa un correo electrónico válido.');
      return;
    }

    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanGame = gameNickInput.trim() || nameInput.trim();
    const cleanDiscord = discordNickInput.trim();
    const cleanPublicId = publicIdInput.trim();

    let updatedAll = [...allUsers];
    const existingIndex = updatedAll.findIndex(
      (u) => !u.isGuest && u.email && u.email.toLowerCase().trim() === cleanEmail
    );

    const isOwnerByDefault = cleanEmail === 'leofrias7754366@gmail.com' || cleanGame.toLowerCase().includes('axelto1122');
    const wasOwner = existingIndex >= 0 ? (!!updatedAll[existingIndex].isOwner || isOwnerByDefault) : isOwnerByDefault;

    const newUser: UserProfile = {
      email: cleanEmail,
      name: cleanGame || (existingIndex >= 0 ? updatedAll[existingIndex].name : undefined),
      gameNick: cleanGame || (existingIndex >= 0 ? updatedAll[existingIndex].gameNick : undefined),
      discordNick: cleanDiscord || (existingIndex >= 0 ? updatedAll[existingIndex].discordNick : undefined),
      publicId: cleanPublicId || (existingIndex >= 0 ? updatedAll[existingIndex].publicId : undefined),
      isGuest: false,
      registeredAt: existingIndex >= 0 ? updatedAll[existingIndex].registeredAt : new Date().toISOString(),
      isOwner: wasOwner,
    };

    if (existingIndex >= 0) {
      updatedAll[existingIndex] = {
        ...updatedAll[existingIndex],
        ...newUser,
      };
    } else {
      updatedAll.push(newUser);
    }

    setUser(newUser);
    setAllUsers(updatedAll);

    localStorage.setItem('dinastia_user', JSON.stringify(newUser));
    localStorage.setItem('dinastia_all_users', JSON.stringify(updatedAll));

    // Save to server backend database
    const finalUsers = await saveUserToServer(newUser, updatedAll);

    // Send Discord Webhook with registration info & list of registered users
    sendDiscordRegistrationNotification(newUser, finalUsers);
    sendDiscordPromoNotification();

    setIsAuthModalOpen(false);
    setEmailInput('');
    setNameInput('');
    setPublicIdInput('');
    setAuthError('');
  };

  const handleGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!discordNickInput.trim() || !gameNickInput.trim()) {
      setGuestError('Por favor ingresa tu Nick de Discord y tu Apodo en el Juego.');
      return;
    }

    const cleanDiscord = discordNickInput.trim();
    const cleanGame = gameNickInput.trim();

    const guestUser: UserProfile = {
      email: 'Invitado',
      name: `${cleanGame} (Discord: ${cleanDiscord})`,
      publicId: publicIdInput.trim() || undefined,
      discordNick: cleanDiscord,
      gameNick: cleanGame,
      isGuest: true,
      registeredAt: new Date().toISOString(),
    };

    setUser(guestUser);
    localStorage.setItem('dinastia_user', JSON.stringify(guestUser));

    // Save to server backend database
    const finalUsers = await saveUserToServer(guestUser, allUsers);

    // Send Discord Webhook for Guest Entry
    sendDiscordRegistrationNotification(guestUser, finalUsers);
    sendDiscordPromoNotification();

    setIsAuthModalOpen(false);
    setIsGuestFormView(false);
    setDiscordNickInput('');
    setGameNickInput('');
    setPublicIdInput('');
    setGuestError('');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('dinastia_user');
    setIsGuestFormView(false);
    setIsAuthModalOpen(true);
  };

  const openPaymentModal = (type: 'SPLINTER' | 'SPLINTER ETERNAL', name: string, price: number) => {
    setSelectedPlanForCheckout({ type, name, price });
  };

  const handleFinalizePurchase = async () => {
    if (!selectedPlanForCheckout) return;

    const newPurchase: PurchaseItem = {
      id: Math.random().toString(36).substring(2, 9),
      type: selectedPlanForCheckout.type,
      name: selectedPlanForCheckout.name,
      price: selectedPlanForCheckout.price,
      timestamp: new Date(),
    };

    setPurchases((prev) => [newPurchase, ...prev]);
    setLastPurchased(selectedPlanForCheckout.type);
    
    // Save purchase to backend server
    try {
      await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPurchase),
      });
    } catch (e) {
      console.error('Error al guardar compra en servidor:', e);
    }

    // Enviar notificación al webhook de Discord
    sendDiscordNotification(selectedPlanForCheckout, user);

    setShowToast(true);
    setSelectedPlanForCheckout(null);

    setTimeout(() => {
      setShowToast(false);
    }, 4000);
  };

  const getUserKey = (u: UserProfile | null) => {
    if (!u) return '';
    if (u.isGuest) {
      return `guest:${(u.discordNick || '').toLowerCase().trim()}:${(u.gameNick || '').toLowerCase().trim()}`;
    }
    return `email:${u.email.toLowerCase().trim()}`;
  };

  const currentUserKey = getUserKey(user);
  const userHasReviewed = !!currentUserKey && reviews.some((r) => r.userKey === currentUserKey);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    if (!currentUserKey) return;

    if (userHasReviewed) {
      setReviewError('Ya has enviado una calificación previamente con tu usuario registrado.');
      return;
    }

    if (!reviewComment.trim()) {
      setReviewError('Por favor escribe tu comentario u opinión sobre la tienda.');
      return;
    }

    setIsSubmittingReview(true);
    setReviewError('');
    setReviewSuccess('');

    const displayName = user.isGuest
      ? (user.gameNick || 'Invitado')
      : (user.name || user.email);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userKey: currentUserKey,
          userName: displayName,
          userBadge: user.isGuest ? 'Invitado' : 'Registrado',
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.reviews)) {
        setReviews(data.reviews);
        localStorage.setItem('dinastia_reviews', JSON.stringify(data.reviews));
        setReviewSuccess('¡Tu calificación fue publicada en el Chat Global!');
        setReviewComment('');
      } else {
        setReviewError(data.error || 'Error al publicar la calificación.');
      }
    } catch (err) {
      // Offline fallback: save locally if network issue occurs
      const localReview: ReviewItem = {
        id: Date.now().toString(),
        userKey: currentUserKey,
        userName: displayName,
        userBadge: user.isGuest ? 'Invitado' : 'Registrado',
        rating: reviewRating,
        comment: reviewComment.trim(),
        timestamp: new Date().toISOString(),
      };
      const updatedReviews = [localReview, ...reviews.filter((r) => r.userKey !== currentUserKey)];
      setReviews(updatedReviews);
      localStorage.setItem('dinastia_reviews', JSON.stringify(updatedReviews));
      setReviewSuccess('¡Tu calificación fue guardada y publicada!');
      setReviewComment('');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const isUserOwner = (u: UserProfile | null) => {
    if (isManualOwnerMode) return true;
    if (!u) return false;
    if (u.isOwner) return true;
    const game = (u.gameNick || '').toLowerCase().trim();
    const discord = (u.discordNick || '').toLowerCase().trim();
    const email = (u.email || '').toLowerCase().trim();
    const name = (u.name || '').toLowerCase().trim();

    return (
      discord.includes('axelto1122') ||
      game.includes('axelto1122') ||
      email === 'leofrias7754366@gmail.com' ||
      name.includes('axelto1122') ||
      name.includes('owner')
    );
  };

  const isUserAdmin = (u: UserProfile | null) => {
    if (!u) return false;
    if (u.isAdmin) return true;
    if (!u.isGuest && u.email) {
      const cleanEmail = u.email.toLowerCase().trim();
      const serverMatch = allUsers.find(
        (usr) => !usr.isGuest && usr.email && usr.email.toLowerCase().trim() === cleanEmail
      );
      if (serverMatch && serverMatch.isAdmin) return true;
    }
    return false;
  };

  const canPostAnnouncement = (u: UserProfile | null) => {
    return isUserOwner(u) || isUserAdmin(u);
  };

  const addCommandLog = (text: string, type: 'info' | 'success' | 'error' | 'cmd' = 'info') => {
    const newLog: CommandLog = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 6),
      text,
      type,
      time: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    setCommandLogs((prev) => [...prev, newLog]);

    fetch('/api/command-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLog),
    }).catch((err) => console.error('Error al guardar log de comandos:', err));
  };

  const handleToggleAdminStatus = async (targetEmail: string, grant: boolean) => {
    const cleanEmail = targetEmail.trim().toLowerCase();
    if (!cleanEmail) {
      addCommandLog('Error: Por favor especifica un correo electrónico válido.', 'error');
      return false;
    }

    let updatedAll = [...allUsers];
    const idx = updatedAll.findIndex(
      (u) => !u.isGuest && u.email && u.email.toLowerCase().trim() === cleanEmail
    );

    if (idx < 0) {
      const newUser: UserProfile = {
        email: cleanEmail,
        isGuest: false,
        registeredAt: new Date().toISOString(),
        isAdmin: grant,
      };
      updatedAll.push(newUser);
    } else {
      updatedAll[idx] = { ...updatedAll[idx], isAdmin: grant };
    }

    setAllUsers(updatedAll);
    localStorage.setItem('dinastia_all_users', JSON.stringify(updatedAll));

    if (user && !user.isGuest && user.email && user.email.toLowerCase().trim() === cleanEmail) {
      const updatedCurrent = { ...user, isAdmin: grant };
      setUser(updatedCurrent);
      localStorage.setItem('dinastia_user', JSON.stringify(updatedCurrent));
    }

    const targetUserToSave = idx >= 0 ? updatedAll[idx] : updatedAll[updatedAll.length - 1];
    await saveUserToServer(targetUserToSave, updatedAll);

    if (grant) {
      addCommandLog(`Rol ADMIN otorgado exitosamente a ${cleanEmail} 🛡️.`, 'success');
    } else {
      addCommandLog(`Rol ADMIN revocado de ${cleanEmail}.`, 'info');
    }
    return true;
  };

  const handleExecuteCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawCmd = commandInput.trim();
    if (!rawCmd) return;

    addCommandLog(`> ${rawCmd}`, 'cmd');
    setCommandInput('');

    const parts = rawCmd.split(' ').filter(Boolean);
    const mainCmd = parts[0]?.toLowerCase();

    if (mainCmd === '/admin') {
      const action = parts[1]?.toLowerCase();
      const target = parts[2]?.toLowerCase();

      if (action === 'dar' || action === 'add' || action === 'grant') {
        if (!target) {
          addCommandLog('Uso: /admin dar <email_del_usuario>', 'error');
          return;
        }
        await handleToggleAdminStatus(target, true);
      } else if (action === 'quitar' || action === 'remove' || action === 'revoke') {
        if (!target) {
          addCommandLog('Uso: /admin quitar <email_del_usuario>', 'error');
          return;
        }
        await handleToggleAdminStatus(target, false);
      } else if (action === 'list' || action === 'listar') {
        const admins = allUsers.filter((u) => !u.isGuest && isUserAdmin(u));
        if (admins.length === 0) {
          addCommandLog('No hay ningún Administrador asignado actualmente.', 'info');
        } else {
          addCommandLog(`Lista de Admins (${admins.length}): ${admins.map((a) => a.email).join(', ')}`, 'info');
        }
      } else {
        addCommandLog('Comandos de admin disponibles: /admin dar <email>, /admin quitar <email>, /admin list', 'info');
      }
    } else if (mainCmd === '/video' || mainCmd === '/tutorial') {
      const subAction = parts[1]?.toLowerCase();
      if (subAction === 'eliminar' || subAction === 'borrar' || subAction === 'delete') {
        if (!isUserOwner(user)) {
          addCommandLog('Error: Solo el usuario con ROL OWNER tiene permisos para eliminar el video.', 'error');
          return;
        }
        await handleDeleteTutorialVideo();
        addCommandLog('Video tutorial eliminado con éxito del servidor.', 'success');
      } else if (subAction === 'agregar' || subAction === 'set' || subAction === 'url') {
        const urlToSet = parts.slice(2).join(' ').trim();
        if (!urlToSet) {
          addCommandLog('Uso: /video agregar <url de youtube o video>', 'error');
          return;
        }
        if (!isUserOwner(user)) {
          addCommandLog('Error: Solo el usuario con ROL OWNER tiene permisos para configurar videos.', 'error');
          return;
        }
        await saveTutorialUrlDirect(urlToSet);
        addCommandLog(`Video de YouTube configurado y guardado con éxito: ${urlToSet}`, 'success');
      } else {
        setIsTutorialVideoModalOpen(true);
        addCommandLog(`Abriendo gestor de Video Tutorial Webhook... (Archivo actual: ${uploadedVideoFileName || webhookTutorialVideoUrl || 'Ninguno'})`, 'success');
      }
    } else if (mainCmd === '/help' || mainCmd === 'help') {
      addCommandLog('Comandos disponibles:\n- /video o /tutorial (Abrir gestor)\n- /video agregar <url de youtube>\n- /video eliminar (Borrar video actual)\n- /admin dar <email>\n- /admin quitar <email>\n- /admin list\n- /clear', 'info');
    } else if (mainCmd === '/clear') {
      setCommandLogs([]);
      fetch('/api/command-logs', { method: 'DELETE' }).catch((err) => console.error('Error al limpiar logs:', err));
    } else {
      addCommandLog(`Comando no reconocido: "${rawCmd}". Usa /help para ver la lista.`, 'error');
    }
  };

  const handleClaimOwner = async () => {
    const code = prompt('Ingresa la clave de Owner o tu apodo Axelto1122:');
    if (!code) return;

    const lowerCode = code.toLowerCase().trim();
    const isValidCode = lowerCode.includes('axelto1122') || lowerCode === '1122' || lowerCode.includes('owner');

    if (!isValidCode) {
      alert('Clave o apodo no reconocido como Owner.');
      return;
    }

    setIsManualOwnerMode(true);

    if (user && !user.isGuest && user.email) {
      const updatedUser: UserProfile = { ...user, isOwner: true };
      setUser(updatedUser);
      localStorage.setItem('dinastia_user', JSON.stringify(updatedUser));

      let updatedAll = [...allUsers];
      const idx = updatedAll.findIndex(
        (u) => !u.isGuest && u.email && u.email.toLowerCase().trim() === user.email.toLowerCase().trim()
      );

      if (idx >= 0) {
        updatedAll[idx] = { ...updatedAll[idx], isOwner: true };
      } else {
        updatedAll.push(updatedUser);
      }

      setAllUsers(updatedAll);
      localStorage.setItem('dinastia_all_users', JSON.stringify(updatedAll));

      await saveUserToServer(updatedUser, updatedAll);

      alert(`¡Rol OWNER activado y guardado permanentemente para tu correo (${user.email})! 👑`);
    } else if (user && user.isGuest) {
      const updatedUser: UserProfile = { ...user, isOwner: true };
      setUser(updatedUser);
      localStorage.setItem('dinastia_user', JSON.stringify(updatedUser));

      let updatedAll = [...allUsers];
      const idx = updatedAll.findIndex(
        (u) => u.isGuest && u.discordNick === user.discordNick && u.gameNick === user.gameNick
      );
      if (idx >= 0) updatedAll[idx] = { ...updatedAll[idx], isOwner: true };
      else updatedAll.push(updatedUser);

      setAllUsers(updatedAll);
      localStorage.setItem('dinastia_all_users', JSON.stringify(updatedAll));
      await saveUserToServer(updatedUser, updatedAll);

      const ownerEmail = prompt('Rol Owner verificado. Ingresa tu correo registrado para asociarlo y guardarlo permanentemente en tu cuenta:');
      if (ownerEmail && ownerEmail.includes('@')) {
        const cleanEmail = ownerEmail.trim().toLowerCase();
        const regUser: UserProfile = {
          email: cleanEmail,
          name: user.gameNick || user.name,
          discordNick: user.discordNick,
          gameNick: user.gameNick,
          isGuest: false,
          registeredAt: new Date().toISOString(),
          isOwner: true,
        };
        setUser(regUser);
        localStorage.setItem('dinastia_user', JSON.stringify(regUser));

        const existingIndex = updatedAll.findIndex(
          (u) => !u.isGuest && u.email && u.email.toLowerCase().trim() === cleanEmail
        );
        if (existingIndex >= 0) {
          updatedAll[existingIndex] = { ...updatedAll[existingIndex], isOwner: true };
        } else {
          updatedAll.push(regUser);
        }
        setAllUsers(updatedAll);
        localStorage.setItem('dinastia_all_users', JSON.stringify(updatedAll));

        const finalUsers = await saveUserToServer(regUser, updatedAll);
        sendDiscordRegistrationNotification(regUser, finalUsers);

        alert(`¡Rol OWNER vinculado y guardado permanentemente para el correo ${cleanEmail}! 👑`);
      } else {
        alert('Rol OWNER activado para esta sesión.');
      }
    } else {
      const ownerEmail = prompt('Clave correcta. Ingresa tu correo electrónico registrado para guardar el Rol OWNER permanentemente en tu cuenta:');
      if (ownerEmail && ownerEmail.includes('@')) {
        const cleanEmail = ownerEmail.trim().toLowerCase();

        let updatedAll = [...allUsers];
        const existingIndex = updatedAll.findIndex(
          (u) => !u.isGuest && u.email && u.email.toLowerCase().trim() === cleanEmail
        );

        const newUser: UserProfile = {
          email: cleanEmail,
          name: existingIndex >= 0 ? updatedAll[existingIndex].name : undefined,
          isGuest: false,
          registeredAt: existingIndex >= 0 ? updatedAll[existingIndex].registeredAt : new Date().toISOString(),
          isOwner: true,
        };

        if (existingIndex >= 0) {
          updatedAll[existingIndex] = { ...updatedAll[existingIndex], isOwner: true };
        } else {
          updatedAll.push(newUser);
        }

        setUser(newUser);
        setAllUsers(updatedAll);
        localStorage.setItem('dinastia_user', JSON.stringify(newUser));
        localStorage.setItem('dinastia_all_users', JSON.stringify(updatedAll));

        const finalUsers = await saveUserToServer(newUser, updatedAll);
        sendDiscordRegistrationNotification(newUser, finalUsers);

        alert(`¡Rol OWNER registrado y guardado permanentemente para el correo ${cleanEmail}! 👑`);
      } else {
        alert('¡Rol OWNER verificado con éxito! 👑 Se ha activado para esta sesión.');
      }
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPostAnnouncement(user)) {
      setAnnouncementError('Solo usuarios con Rol OWNER o ADMIN pueden publicar anuncios.');
      return;
    }

    if (!announcementText.trim()) {
      setAnnouncementError('Por favor escribe el contenido de tu anuncio.');
      return;
    }

    setIsPostingAnnouncement(true);
    setAnnouncementError('');
    setAnnouncementSuccess('');

    try {
      const authorName = user?.gameNick || user?.discordNick || user?.name || (isUserOwner(user) ? 'Axelto1122' : 'Admin');
      const badge = isUserOwner(user) ? '(Owner 👑)' : '(Admin 🛡️)';
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: `${authorName} ${badge}`,
          message: announcementText.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.announcements)) {
        setAnnouncements(data.announcements);
        localStorage.setItem('dinastia_announcements', JSON.stringify(data.announcements));
        setAnnouncementSuccess('¡Anuncio oficial publicado con éxito!');
        setAnnouncementText('');
      } else {
        setAnnouncementError(data.error || 'Error al publicar anuncio.');
      }
    } catch (err) {
      // Local storage fallback so announcements are never lost
      const authorName = user?.gameNick || user?.discordNick || user?.name || (isUserOwner(user) ? 'Axelto1122' : 'Admin');
      const badge = isUserOwner(user) ? '(Owner 👑)' : '(Admin 🛡️)';
      const localAnnouncement: AnnouncementItem = {
        id: Date.now().toString(),
        author: `${authorName} ${badge}`,
        message: announcementText.trim(),
        timestamp: new Date().toISOString(),
      };
      const updated = [localAnnouncement, ...announcements];
      setAnnouncements(updated);
      localStorage.setItem('dinastia_announcements', JSON.stringify(updated));
      setAnnouncementSuccess('¡Anuncio oficial publicado y guardado localmente!');
      setAnnouncementText('');
    } finally {
      setIsPostingAnnouncement(false);
    }
  };

  const handlePostAdminMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canPostAnnouncement(user)) {
      setAdminChatError('Solo usuarios con Rol OWNER o ADMIN tienen acceso al Chat de Admins.');
      return;
    }

    if (!adminChatText.trim()) {
      setAdminChatError('El mensaje no puede estar vacío.');
      return;
    }

    setIsPostingAdminChat(true);
    setAdminChatError('');

    try {
      const authorName = user?.gameNick || user?.discordNick || user?.name || (isUserOwner(user) ? 'Axelto1122' : 'Admin');
      const badge = isUserOwner(user) ? '👑 OWNER' : '🛡️ ADMIN';
      const res = await fetch('/api/admin-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: authorName,
          badge: badge,
          message: adminChatText.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.messages)) {
        setAdminMessages(data.messages);
        localStorage.setItem('dinastia_admin_messages', JSON.stringify(data.messages));
        setAdminChatText('');
      } else {
        setAdminChatError(data.error || 'Error al enviar mensaje de admin.');
      }
    } catch (err) {
      setAdminChatError('Error de red al intentar conectar con el servidor.');
    } finally {
      setIsPostingAdminChat(false);
    }
  };

  const handleCopyAlias = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAlias(true);
    setTimeout(() => setCopiedAlias(false), 2000);
  };

  const removePurchase = async (id: string) => {
    setPurchases((prev) => prev.filter((item) => item.id !== id));
    try {
      await fetch(`/api/purchases/${id}`, {
        method: 'DELETE',
      });
    } catch (err) {
      console.error('Error al eliminar compra del servidor:', err);
    }
  };

  const splinterCount = purchases.filter((p) => p.type === 'SPLINTER').length;
  const splinterEternalCount = purchases.filter((p) => p.type === 'SPLINTER ETERNAL').length;
  const totalPrice = purchases.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="relative min-h-screen bg-[#050508] text-white flex flex-col items-center justify-between p-4 sm:p-8 font-sans overflow-x-hidden selection:bg-orange-500 selection:text-white">
      {/* Background Ambient Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-950/30 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-rose-950/30 rounded-full blur-[120px]" />
      </div>

      {/* Top Bar / Header */}
      <header className="relative z-10 w-full max-w-6xl xl:max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4 py-4 px-6 sm:px-8 bg-[#0d0d12]/90 backdrop-blur-md rounded-2xl border border-orange-900/40 shadow-[0_0_40px_-10px_rgba(234,88,12,0.2)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-600 via-red-500 to-rose-700 p-0.5 flex items-center justify-center shadow-md">
            <div className="w-full h-full bg-[#050508] rounded-[10px] flex items-center justify-center">
              <Zap className="w-5 h-5 text-orange-400" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter uppercase italic bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-rose-300 to-rose-500">
              DINASTIA STORE
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Selecciona tu plan digital</p>
          </div>
        </div>

        {/* User Account Badge & Navigation Buttons */}
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center md:justify-end">
          {canPostAnnouncement(user) && (
            <button
              onClick={() => setIsAdminChatModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-950 via-teal-900 to-emerald-950 hover:from-emerald-900 hover:to-teal-800 text-emerald-200 border-2 border-emerald-500/80 font-black text-xs cursor-pointer transition-all active:scale-95 shadow-lg shadow-emerald-950/60"
              title="Abrir Ventana Grande de la Sección Exclusiva de Admins & Owner"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span className="text-xs uppercase tracking-wider font-extrabold">SECCIÓN DE ADMIN</span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {adminMessages.length} msgs
              </span>
            </button>
          )}

          <button
            onClick={() => setIsPromoModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-orange-950/80 via-amber-900/60 to-orange-950/80 hover:from-orange-900 hover:to-amber-800 text-yellow-300 border border-amber-500/50 font-bold text-xs cursor-pointer transition-all active:scale-95 shadow-md"
            title="Abrir Webhook Promocional de la Tienda"
          >
            <Share2 className="w-3.5 h-3.5 text-yellow-400 animate-bounce" />
            <span className="text-xs uppercase tracking-wider font-extrabold">Promocionar Tienda</span>
          </button>

          <button
            onClick={() => {
              const el = document.getElementById('announcements-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-950/60 hover:bg-orange-900/80 text-orange-200 border border-orange-700/50 font-bold text-xs cursor-pointer transition-all active:scale-95 shadow-sm"
            title="Ir al Chat de Anuncios Oficiales"
          >
            <Megaphone className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
            <span className="text-xs uppercase tracking-wider">Anuncios</span>
            <span className="text-xs font-bold text-yellow-400">({announcements.length})</span>
          </button>

          <button
            onClick={() => {
              const el = document.getElementById('chat-global-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-yellow-950/40 hover:bg-yellow-900/60 text-yellow-300 border border-yellow-700/40 font-bold text-xs cursor-pointer transition-all active:scale-95 shadow-sm"
            title="Ir al Chat Global de Calificaciones"
          >
            <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span className="text-xs uppercase tracking-wider">Calificaciones</span>
            <span className="text-xs font-bold text-yellow-400">({reviews.length})</span>
          </button>

          <button
            onClick={() => setIsRulesModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-950/40 hover:bg-orange-900/60 text-orange-300 border border-orange-700/40 font-bold text-xs cursor-pointer transition-all active:scale-95 shadow-sm"
            title="Ver las 10 Reglas de la Tienda"
          >
            <BookOpen className="w-3.5 h-3.5 text-orange-400" />
            <span className="text-xs uppercase tracking-wider">Reglas</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#16161e] border border-gray-800 text-xs">
              <div className="flex items-center gap-1.5 text-gray-200">
                {isUserOwner(user) ? (
                  <Crown className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                ) : user.isGuest ? (
                  <span className="text-yellow-400">🕵️</span>
                ) : (
                  <UserCheck className="w-4 h-4 text-orange-400" />
                )}
                <span className="font-semibold max-w-[120px] sm:max-w-[180px] truncate">
                  {user.isGuest
                    ? `${user.gameNick || 'Invitado'} (${user.discordNick || 'Discord'})`
                    : user.email}
                </span>
                {isUserOwner(user) && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 font-extrabold flex items-center gap-1">
                    OWNER 👑
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                title="Cerrar sesión / Cambiar de cuenta"
                className="ml-1 text-gray-500 hover:text-red-400 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orange-600/20 hover:bg-orange-600/30 text-orange-300 border border-orange-500/40 font-bold text-xs cursor-pointer transition-all"
            >
              <User className="w-4 h-4" />
              <span>Registrarse</span>
            </button>
          )}

          <button
            id="cart-toggle-btn"
            onClick={() => setIsCartOpen(!isCartOpen)}
            className="relative flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-700 to-red-600 hover:from-orange-600 hover:to-red-500 text-white font-black text-xs uppercase tracking-wider border border-orange-400/50 transition-all active:scale-95 cursor-pointer shadow-lg shadow-orange-950/60 flex-shrink-0"
          >
            <ShoppingCart className="w-4 h-4 text-white" />
            <span className="inline font-extrabold">COMPRAS</span>
            {purchases.length > 0 && (
              <span className="ml-1 bg-yellow-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full shadow-sm">
                {purchases.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 w-full max-w-6xl my-auto py-10 flex flex-col items-center justify-center gap-12">
        {/* Immersive Theme Header */}
        <div className="text-center space-y-3">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase italic text-gray-200">
            ESTO ES UNA APP DE <span className="text-[#ea580c]">PRUEBA</span>
          </h2>
          <p className="text-gray-500 uppercase tracking-widest text-xs font-semibold">
            By axelto1122 <span className="text-[#ea580c] font-bold">IN</span> discord <span className="text-[#facc15] font-bold">PROGRAMADOR</span>
          </p>
        </div>

        {/* Main Store Products: ZENT & VIP side-by-side with Chat de Anuncios alongside ZENT */}
        <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 w-full">
          
          {/* CHAT DE ANUNCIOS (GLOBAL: TODOS LEEN, SOLO ADMINS Y OWNER ESCRIBEN) */}
          <div id="announcements-section" className="w-full lg:w-80 flex flex-col justify-between gap-4 bg-[#0d0d12]/95 border-2 border-orange-600/50 hover:border-orange-400 rounded-3xl p-5 shadow-[0_0_40px_-10px_rgba(234,88,12,0.25)] min-h-[380px] order-2 lg:order-1">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-orange-900/40 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-orange-950/60 border border-orange-700/50 text-orange-400">
                  <Megaphone className="w-5 h-5 animate-pulse text-yellow-400" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-wider text-orange-200 flex items-center gap-1.5">
                    <span>Anuncios</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 font-extrabold">
                      📢 OFICIAL
                    </span>
                  </h3>
                  <p className="text-[10px] text-gray-400">Avisos oficiales para toda la comunidad</p>
                </div>
              </div>
              <span className="text-[10px] px-2 py-1 rounded-lg bg-[#161622] border border-gray-800 text-gray-400 font-bold">
                {announcements.length}
              </span>
            </div>

            {/* Announcements Scroll Feed */}
            <div className="flex-1 overflow-y-auto max-h-52 pr-1 space-y-3 custom-scrollbar">
              {announcements.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-xs italic">
                  Aún no hay anuncios publicados.
                </div>
              ) : (
                announcements.map((ann) => (
                  <div key={ann.id} className="p-3 rounded-2xl bg-[#14141f] border border-orange-900/40 space-y-1.5 relative">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-extrabold text-yellow-400 flex items-center gap-1">
                        <Crown className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                        <span>{ann.author}</span>
                      </span>
                      <span className="text-[10px] text-gray-500 font-medium">
                        {new Date(ann.timestamp).toLocaleDateString('es-AR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <p className="text-xs text-gray-200 leading-relaxed font-normal">
                      {ann.message}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Owner/Admin Announcement Post Box OR Read-Only Notice */}
            <div className="pt-3 border-t border-orange-900/40">
              {canPostAnnouncement(user) ? (
                <form onSubmit={handlePostAnnouncement} className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold text-yellow-400">
                    <span className="flex items-center gap-1">
                      {isUserOwner(user) ? (
                        <>
                          <Crown className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                          <span>Escribir Anuncio (Rol Owner Activo)</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-300">Escribir Anuncio (Rol Admin Activo 🛡️)</span>
                        </>
                      )}
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    value={announcementText}
                    onChange={(e) => setAnnouncementText(e.target.value)}
                    placeholder={isUserOwner(user) ? "Escribe tu anuncio como Owner aquí..." : "Escribe tu anuncio como Admin aquí..."}
                    className="w-full p-2.5 rounded-xl bg-[#09090e] border border-orange-700/50 text-white text-xs focus:outline-none focus:border-yellow-400 placeholder-gray-600 resize-none"
                  />
                  {announcementError && <p className="text-[11px] text-red-400 font-bold text-center">{announcementError}</p>}
                  {announcementSuccess && <p className="text-[11px] text-emerald-400 font-bold text-center">{announcementSuccess}</p>}
                  <button
                    type="submit"
                    disabled={isPostingAnnouncement}
                    className="w-full py-2.5 bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-500 hover:from-orange-500 hover:to-yellow-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>{isPostingAnnouncement ? 'PUBLICANDO...' : 'PUBLICAR ANUNCIO'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPromoModalOpen(true)}
                    className="w-full py-2 bg-gradient-to-r from-orange-950/90 via-amber-950/80 to-orange-950/90 hover:from-orange-900 hover:to-amber-900 border border-amber-500/50 text-yellow-300 font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Share2 className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
                    <span>PROMOCIÓN DE LA TIENDA</span>
                  </button>
                </form>
              ) : (
                <div className="p-3 rounded-2xl bg-[#14141f] border border-gray-800/80 space-y-2 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400 font-medium">
                    <Lock className="w-3.5 h-3.5 text-yellow-500" />
                    <span>Canal de solo lectura. Solo el **Rol Owner** o **Admins** pueden publicar.</span>
                  </div>
                  <button
                    onClick={handleClaimOwner}
                    className="text-[11px] text-orange-400 hover:text-orange-300 font-bold underline cursor-pointer"
                  >
                    🔑 ¿Eres Axelto1122? Activar y Guardar Rol Owner
                  </button>
                </div>
              )}
            </div>
          </div>



          {/* MAIN STORE BUTTONS: SPLINTER & SPLINTER ETERNAL SIDE BY SIDE */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-10 order-1 lg:order-2">
            
            {/* SPLINTER SECTION */}
            <div className="flex flex-col items-center gap-6 group">
              {/* SPLINTER Square Box */}
              <motion.div
                id="splinter-card"
                whileHover={{ scale: 1.04, y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => openPaymentModal('SPLINTER', 'Membresía SPLINTER', 1500)}
                className="w-56 h-56 sm:w-64 sm:h-64 bg-[#0d0d12] border-2 border-orange-900/50 hover:border-orange-500 rounded-2xl shadow-[0_0_50px_-12px_rgba(234,88,12,0.3)] hover:shadow-[0_0_60px_-10px_rgba(234,88,12,0.5)] transition-all duration-300 flex flex-col items-center justify-center p-6 text-center group cursor-pointer relative overflow-hidden"
              >
                {/* Inner Decorative Glow */}
                <div className="absolute -right-8 -top-8 w-28 h-28 bg-orange-600/20 rounded-full blur-xl group-hover:bg-orange-600/40 transition-all" />
                
                <div className="p-3 rounded-2xl bg-orange-950/40 border border-orange-800/40 mb-3 text-orange-400 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-8 h-8" />
                </div>

                {/* SPLINTER in Orange-Reddish Letters */}
                <span className="text-3xl sm:text-4xl font-black text-[#ea580c] tracking-tight uppercase group-hover:text-orange-400 transition-colors drop-shadow-[0_4px_20px_rgba(234,88,12,0.5)]">
                  SPLINTER
                </span>

                <span className="text-xs font-semibold text-orange-300/70 mt-3 tracking-widest uppercase">
                  $1.000 PESOS / MES
                </span>
              </motion.div>

              {/* Small COMPRAR Button below SPLINTER */}
              <motion.button
                id="comprar-splinter-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openPaymentModal('SPLINTER', 'Membresía SPLINTER', 1500)}
                className="px-8 py-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold text-sm uppercase tracking-widest rounded-lg shadow-lg shadow-orange-950/60 border border-orange-400/30 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <span>COMPRAR</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>

            {/* SPLINTER ETERNAL SECTION */}
            <div className="flex flex-col items-center gap-6 group">
              {/* SPLINTER ETERNAL Square Box */}
              <motion.div
                id="splinter-eternal-card"
                whileHover={{ scale: 1.04, y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => openPaymentModal('SPLINTER ETERNAL', 'Membresía SPLINTER ETERNAL', 2500)}
                className="w-56 h-56 sm:w-64 sm:h-64 bg-[#0d0d12] border-2 border-rose-800/60 hover:border-rose-500 rounded-2xl shadow-[0_0_50px_-12px_rgba(225,29,72,0.25)] hover:shadow-[0_0_60px_-10px_rgba(225,29,72,0.45)] transition-all duration-300 flex flex-col items-center justify-center p-6 text-center group cursor-pointer relative overflow-hidden"
              >
                {/* Inner Decorative Glow */}
                <div className="absolute -right-8 -top-8 w-28 h-28 bg-rose-600/20 rounded-full blur-xl group-hover:bg-rose-600/40 transition-all" />

                <div className="p-3 rounded-2xl bg-rose-950/50 border border-rose-800/50 mb-3 text-rose-400 group-hover:scale-110 transition-transform">
                  <Crown className="w-8 h-8" />
                </div>

                {/* SPLINTER ETERNAL in Rose-Bordó Letters */}
                <span className="text-xl sm:text-2xl font-black text-[#f43f5e] tracking-tight uppercase group-hover:text-rose-400 transition-colors drop-shadow-[0_4px_20px_rgba(244,63,94,0.5)]">
                  SPLINTER ETERNAL
                </span>

                <span className="text-xs font-semibold text-rose-300/80 mt-3 tracking-widest uppercase">
                  $3.000 PESOS
                </span>
              </motion.div>

              {/* Small COMPRAR Button below SPLINTER ETERNAL */}
              <motion.button
                id="comprar-splinter-eternal-btn"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openPaymentModal('SPLINTER ETERNAL', 'Membresía SPLINTER ETERNAL', 2500)}
                className="px-8 py-3 bg-gradient-to-r from-rose-600 to-rose-900 hover:from-rose-500 hover:to-rose-800 text-white font-bold text-sm uppercase tracking-widest rounded-lg shadow-lg shadow-rose-950/70 border border-rose-400/40 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <span>COMPRAR</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>

          </div>

        </div>

        {/* Feature Comparison Brief */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl mt-4">
          <div className="p-5 rounded-2xl bg-[#0d0d12] border border-orange-900/40 text-left space-y-2 shadow-lg">
            <div className="flex items-center gap-2 text-orange-400 font-bold text-sm uppercase tracking-wider">
              <Shield className="w-4 h-4" />
              <span>Beneficios SPLINTER</span>
            </div>
            <ul className="text-xs text-gray-400 space-y-1.5 list-disc list-inside">
              <li>Multiplicador x2 en stats</li>
              <li>Comandos exclusivos solo para Splinter</li>
              <li>Tag solo para Splinter en el Discord y en el Host</li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-[#0d0d12] border border-rose-900/50 text-left space-y-2 shadow-lg">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-sm uppercase tracking-wider">
              <Crown className="w-4 h-4" />
              <span>Beneficios SPLINTER ETERNAL</span>
            </div>
            <ul className="text-xs text-gray-400 space-y-1.5 list-disc list-inside">
              <li> x3 en Stats </li>
              <li>Todos los beneficios del splinter pero permanente</li>
              <li>Mas comandos que el splinter normal</li>
            </ul>
          </div>
        </div>

        {/* Footer Meta / Immersive UI theme elements */}
        <div className="mt-4 flex flex-wrap justify-center gap-6 sm:gap-8 text-[10px] uppercase tracking-[0.3em] text-gray-500 font-bold">
          <span>Instant Activation</span>
          <span className="text-gray-800">|</span>
          <span>Global Access</span>
          <span className="text-gray-800">|</span>
          <span>Secure Checkout</span>
        </div>
      </main>

      {/* CHAT GLOBAL DE CALIFICACIONES (1 a 10 Estrellas) */}
      <div id="chat-global-section" className="relative z-10 w-full max-w-4xl mt-10 bg-[#0d0d12]/90 backdrop-blur-md rounded-3xl border border-orange-900/40 p-6 sm:p-8 shadow-2xl space-y-6 overflow-hidden">
        {/* Header & Stats Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-yellow-500/20 to-orange-600/20 border border-yellow-500/30 text-yellow-400 shadow-inner">
              <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
                <span>Chat Global de Calificaciones</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 font-extrabold">
                  1 - 10 ⭐
                </span>
              </h3>
              <p className="text-xs text-gray-400">
                Opiniones y estrellas en vivo de los usuarios de Dinastia Store. (Límite: 1 reseña por usuario).
              </p>
            </div>
          </div>

          {/* Average Rating Score Card */}
          {reviews.length > 0 && (
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#14141c] border border-yellow-500/30">
              <div className="text-right">
                <span className="text-2xl font-black text-yellow-400">
                  {(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)}
                </span>
                <span className="text-xs text-gray-400 font-bold"> / 10</span>
                <span className="block text-[10px] text-gray-500 uppercase tracking-wider font-semibold">
                  {reviews.length} {reviews.length === 1 ? 'Opinión' : 'Opiniones'}
                </span>
              </div>
              <div className="flex text-yellow-400">
                <Star className="w-6 h-6 fill-yellow-400" />
              </div>
            </div>
          )}
        </div>

        {/* Form to submit review */}
        <div className="p-5 rounded-2xl bg-[#13131c] border border-gray-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-orange-300 flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-orange-400" />
              <span>Deja tu Calificación</span>
            </h4>
            <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">
              Solo 1 vez por registro
            </span>
          </div>

          {!user ? (
            <div className="p-4 rounded-xl bg-orange-950/30 border border-orange-800/40 text-center space-y-3">
              <p className="text-xs text-gray-300 font-medium">
                Para publicar tu opinión y estrellas en el Chat Global, debes ingresar primero con tu cuenta o como invitado.
              </p>
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-black text-xs uppercase tracking-widest transition-all cursor-pointer shadow-md"
              >
                INGRESAR / REGISTRARSE
              </button>
            </div>
          ) : userHasReviewed ? (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-700/50 text-center text-emerald-300 text-xs font-bold flex items-center justify-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>¡Gracias! Ya has registrado tu calificación en el Chat Global con esta cuenta.</span>
            </div>
          ) : (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {/* 1 - 10 Star Rating Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider block">
                  Elige las estrellas (de 1 a 10 ⭐):
                </label>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                    const isSelected = reviewRating === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setReviewRating(num)}
                        className={`py-2 px-1 rounded-xl font-black text-xs transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer border ${
                          isSelected
                            ? 'bg-gradient-to-b from-yellow-500 to-amber-600 text-slate-950 border-yellow-300 shadow-md scale-105'
                            : 'bg-[#1a1a24] text-gray-400 border-gray-800 hover:border-yellow-600/50 hover:text-white'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isSelected ? 'fill-slate-950 text-slate-950' : 'text-yellow-500/70'}`} />
                        <span>{num}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-yellow-400">
                    Calificación: {reviewRating} / 10 ⭐
                  </span>
                </div>
              </div>

              {/* Comment / Palabras Input */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider block">
                  Tus palabras / Opinión:
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Escribe aquí tu opinión sobre el servicio, la atención o el sitio..."
                  className="w-full p-3.5 rounded-xl bg-[#0a0a0e] border border-gray-800 text-white text-xs focus:outline-none focus:border-yellow-500 placeholder-gray-600 transition-colors resize-none"
                />
              </div>

              {reviewError && (
                <p className="text-xs text-red-400 font-bold text-center">{reviewError}</p>
              )}
              {reviewSuccess && (
                <p className="text-xs text-emerald-400 font-bold text-center">{reviewSuccess}</p>
              )}

              <button
                type="submit"
                disabled={isSubmittingReview}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-600 hover:from-yellow-400 hover:to-orange-500 text-slate-950 font-black text-xs uppercase tracking-widest shadow-lg transition-all cursor-pointer border border-yellow-300/40 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Star className="w-4 h-4 fill-slate-950" />
                <span>{isSubmittingReview ? 'PUBLICANDO...' : 'PUBLICAR EN CHAT GLOBAL'}</span>
              </button>
            </form>
          )}
        </div>

        {/* List of Reviews / Chat Feed */}
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
          {reviews.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-xs italic">
              Aún no hay mensajes en el Chat Global. ¡Sé el primero en calificar con tus palabras! ⭐
            </div>
          ) : (
            reviews.map((rev) => {
              const displayReviewName = rev.userName.replace(/\s*\(Discord:[^)]*\)/gi, '');
              return (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-[#13131c] border border-gray-800/80 hover:border-orange-900/40 transition-colors space-y-2 relative"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-600 via-red-500 to-yellow-500 flex items-center justify-center text-white font-black text-xs shadow-sm">
                        {displayReviewName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-gray-200">{displayReviewName}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-950/80 text-orange-300 border border-orange-800/50 font-semibold">
                          {rev.userBadge || 'Usuario'}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-500 block">
                        {new Date(rev.timestamp).toLocaleDateString('es-AR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Star Rating Badge */}
                  <div className="flex items-center gap-1 px-3 py-1 rounded-xl bg-yellow-950/40 border border-yellow-600/40 text-yellow-400 font-extrabold text-xs">
                    <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                    <span>{rev.rating} / 10</span>
                  </div>
                </div>

                <p className="text-xs text-gray-300 pl-10 leading-relaxed font-normal">
                  "{rev.comment}"
                </p>
              </div>
              );
            })
          )}
        </div>
      </div>

      {/* User Auth Registration Modal */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050508]/95 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-[#0d0d12] rounded-3xl border-2 border-orange-600/60 p-6 sm:p-8 shadow-[0_0_60px_rgba(234,88,12,0.3)] space-y-6 relative overflow-hidden"
            >
              {/* Decorative Top Glow */}
              <div className="absolute -top-12 -right-12 w-32 h-32 bg-orange-600/30 rounded-full blur-2xl pointer-events-none" />

              {user && (
                <button
                  onClick={() => setIsAuthModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white p-2 rounded-xl bg-[#16161e] transition-colors cursor-pointer"
                >
                  ✕
                </button>
              )}

              {/* Tabs selector */}
              <div className="flex bg-[#14141c] p-1 rounded-2xl border border-orange-900/40 gap-1">
                <button
                  type="button"
                  onClick={() => { setAuthTab('register'); setAuthError(''); }}
                  className={`flex-1 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    authTab === 'register'
                      ? 'bg-orange-600 text-white shadow-md shadow-orange-900/50'
                      : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
                  }`}
                >
                  Registrarse
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthTab('login'); setLoginError(''); }}
                  className={`flex-1 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    authTab === 'login'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-900/50'
                      : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
                  }`}
                >
                  Iniciar Sesión
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthTab('guest'); setGuestError(''); }}
                  className={`flex-1 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    authTab === 'guest'
                      ? 'bg-amber-600 text-white shadow-md shadow-amber-900/50'
                      : 'text-gray-400 hover:text-white hover:bg-[#1a1a24]'
                  }`}
                >
                  Invitado 🕵️
                </button>
              </div>

              {/* ID PUBLIC BANNER & LINK */}
              <div className="p-3.5 rounded-2xl bg-orange-950/50 border border-orange-600/50 text-left space-y-1.5 shadow-md">
                <div className="flex items-center gap-2 text-orange-300 font-extrabold text-xs uppercase tracking-wider">
                  <Key className="w-4 h-4 text-yellow-400" />
                  <span>Ingrese su ID Public</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Entra a este link para conseguir tu public id:{' '}
                  <a
                    href="https://www.haxball.com/playerauth"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-yellow-400 hover:text-yellow-300 font-bold underline break-all inline-flex items-center gap-1"
                  >
                    https://www.haxball.com/playerauth
                    <ExternalLink className="w-3.5 h-3.5 inline" />
                  </a>
                </p>
              </div>

              {/* TAB 1: REGISTRARSE */}
              {authTab === 'register' && (
                <>
                  <div className="text-center space-y-1">
                    <h3 className="text-xl font-black uppercase tracking-tight text-white">
                      Registro de Usuario
                    </h3>
                    <p className="text-xs text-gray-400">
                      Crea tu cuenta con tu correo para guardar tu progreso permanentemente.
                    </p>
                  </div>

                  <form onSubmit={handleRegister} className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-orange-400" />
                        Correo Electrónico:
                      </label>
                      <input
                        type="email"
                        required
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="tuemail@ejemplo.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-orange-900/50 text-white text-sm focus:outline-none focus:border-orange-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-yellow-400" />
                        ID Public (Haxball):
                      </label>
                      <input
                        type="text"
                        value={publicIdInput}
                        onChange={(e) => setPublicIdInput(e.target.value)}
                        placeholder="Pega aquí tu ID Public"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-yellow-900/40 text-white text-sm focus:outline-none focus:border-yellow-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-yellow-400" />
                        Apodo en el Juego:
                      </label>
                      <input
                        type="text"
                        required
                        value={gameNickInput}
                        onChange={(e) => {
                          setGameNickInput(e.target.value);
                          setNameInput(e.target.value);
                        }}
                        placeholder="Ej: AxelKing99"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-gray-800 text-white text-sm focus:outline-none focus:border-yellow-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                        Nick de Discord:
                      </label>
                      <input
                        type="text"
                        value={discordNickInput}
                        onChange={(e) => setDiscordNickInput(e.target.value)}
                        placeholder="Ej: axelto1122"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-gray-800 text-white text-sm focus:outline-none focus:border-indigo-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    {authError && (
                      <p className="text-xs text-red-400 font-bold text-center bg-red-950/50 border border-red-800/60 py-2 rounded-xl">
                        {authError}
                      </p>
                    )}

                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-black text-sm uppercase tracking-widest shadow-lg shadow-orange-900/50 border border-orange-400/30 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>CREAR CUENTA / REGISTRARSE</span>
                      <Check className="w-4 h-4" />
                    </motion.button>
                  </form>
                </>
              )}

              {/* TAB 2: INICIAR SESIÓN */}
              {authTab === 'login' && (
                <>
                  <div className="text-center space-y-1">
                    <h3 className="text-xl font-black uppercase tracking-tight text-white">
                      Iniciar Sesión
                    </h3>
                    <p className="text-xs text-gray-400">
                      Ingresa tus datos de cuenta para acceder a tu perfil.
                    </p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-blue-400" />
                        Correo Electrónico:
                      </label>
                      <input
                        type="email"
                        required
                        value={loginEmailInput}
                        onChange={(e) => setLoginEmailInput(e.target.value)}
                        placeholder="tuemail@ejemplo.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-blue-900/50 text-white text-sm focus:outline-none focus:border-blue-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                        Nick de Discord:
                      </label>
                      <input
                        type="text"
                        required
                        value={loginDiscordInput}
                        onChange={(e) => setLoginDiscordInput(e.target.value)}
                        placeholder="Ej: axelto1122"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-indigo-900/50 text-white text-sm focus:outline-none focus:border-indigo-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-yellow-400" />
                        Apodo en el Juego:
                      </label>
                      <input
                        type="text"
                        required
                        value={loginGameInput}
                        onChange={(e) => setLoginGameInput(e.target.value)}
                        placeholder="Ej: AxelKing99"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-yellow-900/50 text-white text-sm focus:outline-none focus:border-yellow-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-yellow-400" />
                        ID Public (Haxball - Opcional):
                      </label>
                      <input
                        type="text"
                        value={publicIdInput}
                        onChange={(e) => setPublicIdInput(e.target.value)}
                        placeholder="Pega aquí tu ID Public"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-yellow-900/40 text-white text-sm focus:outline-none focus:border-yellow-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    {loginError && (
                      <div className="p-3 rounded-xl bg-red-950/80 border border-red-700/80 text-center space-y-1">
                        <p className="text-xs font-black text-red-300 uppercase tracking-wider flex items-center justify-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-red-400 inline" />
                          <span>{loginError}</span>
                        </p>
                        <p className="text-[10px] text-red-200/80">
                          Si no tienes cuenta, puedes crearte una haciendo clic en el botón "Registrarse".
                        </p>
                      </div>
                    )}

                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm uppercase tracking-widest shadow-lg shadow-blue-900/50 border border-blue-400/30 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>INICIAR SESIÓN</span>
                      <Check className="w-4 h-4" />
                    </motion.button>
                  </form>
                </>
              )}

              {/* TAB 3: INVITADO */}
              {authTab === 'guest' && (
                <>
                  <div className="text-center space-y-1">
                    <h3 className="text-xl font-black uppercase tracking-tight text-white">
                      Ingreso de Invitado
                    </h3>
                    <p className="text-xs text-gray-400">
                      Ingresa tu Nick de Discord y tu Apodo en el juego para acceder rápidamente.
                    </p>
                  </div>

                  <form onSubmit={handleGuestSubmit} className="space-y-3.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-yellow-400" />
                        ID Public (Haxball):
                      </label>
                      <input
                        type="text"
                        value={publicIdInput}
                        onChange={(e) => setPublicIdInput(e.target.value)}
                        placeholder="Pega aquí tu ID Public"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-yellow-900/40 text-white text-sm focus:outline-none focus:border-yellow-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                        Nick de Discord:
                      </label>
                      <input
                        type="text"
                        required
                        value={discordNickInput}
                        onChange={(e) => setDiscordNickInput(e.target.value)}
                        placeholder="Ej: axelto1122"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-indigo-900/50 text-white text-sm focus:outline-none focus:border-indigo-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-yellow-400" />
                        Apodo en el Juego:
                      </label>
                      <input
                        type="text"
                        required
                        value={gameNickInput}
                        onChange={(e) => setGameNickInput(e.target.value)}
                        placeholder="Ej: AxelKing99"
                        className="w-full px-4 py-2.5 rounded-xl bg-[#14141c] border border-yellow-900/50 text-white text-sm focus:outline-none focus:border-yellow-500 placeholder-gray-600 transition-colors"
                      />
                    </div>

                    {guestError && (
                      <p className="text-xs text-red-400 font-bold text-center bg-red-950/50 border border-red-800/60 py-2 rounded-xl">
                        {guestError}
                      </p>
                    )}

                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-500 hover:to-amber-500 text-slate-950 font-black text-sm uppercase tracking-widest shadow-lg shadow-yellow-900/30 border border-yellow-400/40 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>INGRESAR COMO INVITADO</span>
                      <Check className="w-4 h-4" />
                    </motion.button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cart / Purchases Drawer / Modal */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050508]/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#0d0d12] rounded-2xl border border-orange-900/40 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-orange-400" />
                  <h3 className="font-bold text-base uppercase tracking-wider text-gray-100">Resumen de Compras</h3>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="text-gray-400 hover:text-white text-sm font-bold p-1 rounded-lg hover:bg-[#16161e] cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {purchases.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">
                  Aún no has realizado ninguna compra. Presiona <span className="text-orange-400 font-bold">COMPRAR</span> en SPLINTER o SPLINTER ETERNAL.
                </div>
              ) : (
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {purchases.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#16161e] border border-gray-800"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-black text-xs px-2.5 py-1 rounded-md tracking-wider ${
                            item.type === 'SPLINTER'
                              ? 'bg-orange-950/80 text-orange-400 border border-orange-700/50'
                              : 'bg-rose-950/80 text-rose-400 border border-rose-700/50'
                          }`}
                        >
                          {item.type}
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-gray-200">{item.name}</p>
                          <p className="text-[10px] text-gray-500">
                            {item.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-gray-100">${item.price.toLocaleString('es-AR')} PESOS</span>
                        <button
                          onClick={() => removePurchase(item.id)}
                          className="text-gray-500 hover:text-red-400 p-1 transition-colors cursor-pointer"
                          title="Eliminar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {purchases.length > 0 && (
                <div className="pt-3 border-t border-gray-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase tracking-widest block">Total:</span>
                    <span className="text-xl font-extrabold text-white">${totalPrice.toLocaleString('es-AR')} PESOS</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span>SPLINTER: <strong className="text-orange-400">{splinterCount}</strong></span>
                    <span>•</span>
                    <span>SPLINTER ETERNAL: <strong className="text-rose-400">{splinterEternalCount}</strong></span>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Checkout Payment Square Modal */}
      <AnimatePresence>
        {selectedPlanForCheckout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050508]/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`w-full max-w-md bg-[#0d0d12] rounded-3xl border-2 p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden flex flex-col justify-between ${
                selectedPlanForCheckout.type === 'SPLINTER'
                  ? 'border-orange-600/70 shadow-[0_0_60px_rgba(234,88,12,0.3)]'
                  : 'border-rose-600/70 shadow-[0_0_60px_rgba(225,29,72,0.3)]'
              }`}
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedPlanForCheckout(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white p-2 rounded-xl bg-[#16161e] hover:bg-slate-800 transition-colors cursor-pointer"
              >
                ✕
              </button>

              {/* Modal Header */}
              <div className="text-center space-y-2 pt-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16161e] border border-gray-800 text-xs font-bold uppercase tracking-widest">
                  {selectedPlanForCheckout.type === 'SPLINTER' ? (
                    <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                  ) : (
                    <Crown className="w-3.5 h-3.5 text-rose-400" />
                  )}
                  <span
                    className={
                      selectedPlanForCheckout.type === 'SPLINTER'
                        ? 'text-orange-400'
                        : 'text-rose-400'
                    }
                  >
                    PLAN {selectedPlanForCheckout.type}
                  </span>
                </div>
                <h3 className="text-2xl font-black uppercase tracking-tight text-white">
                  Instrucciones de Pago
                </h3>
                <p className="text-xs text-gray-400">
                  Monto a abonar: <strong className="text-white">${selectedPlanForCheckout.price.toLocaleString('es-AR')} PESOS / Mes</strong>
                </p>
              </div>

              {/* Payment Steps Square Container */}
              <div className="space-y-4">
                {/* Step 1: Mercado Pago */}
                <div className="p-4 rounded-2xl bg-[#14141c] border border-blue-500/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-blue-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                      Paga en este Mercado Pago:
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
                      Mercado Pago
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between bg-[#0a0a0f] p-3 rounded-xl border border-gray-800">
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Alias / CVU:</p>
                      <p className="text-sm font-black text-white tracking-wide">axel.friass.mp</p>
                    </div>
                    <button
                      onClick={() => handleCopyAlias('axel.friass.mp')}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      {copiedAlias ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>¡Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Step 2: Discord Ticket */}
                <div className="p-4 rounded-2xl bg-[#14141c] border border-indigo-500/30 space-y-2">
                  <span className="text-xs font-bold uppercase text-indigo-400 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-indigo-400" />
                    Pasos posteriores:
                  </span>
                  <div className="bg-[#0a0a0f] p-3 rounded-xl border border-gray-800 text-xs text-gray-300 space-y-1">
                    <p className="font-bold text-indigo-300 flex items-center gap-1">
                      <span>• Abrí ticket en Discord con todas las pruebas</span>
                    </p>
                    <p className="text-[11px] text-gray-400">
                      Envía el comprobante de pago en el ticket para reclamar tu codigo.
                    </p>
                  </div>
                </div>
              </div>

              {/* FINALIZAR COMPRA Button */}
              <motion.button
                id="finalizar-compra-btn"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleFinalizePurchase}
                className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  selectedPlanForCheckout.type === 'SPLINTER'
                    ? 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white shadow-orange-900/50 border border-orange-400/40'
                    : 'bg-gradient-to-r from-rose-600 to-rose-900 hover:from-rose-500 hover:to-rose-800 text-white shadow-rose-950/70 border border-rose-400/40'
                }`}
              >
                <span>FINALIZAR COMPRA</span>
                <CheckCircle className="w-4 h-4" />
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Purchase Success Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl border ${
              lastPurchased === 'SPLINTER'
                ? 'bg-[#0d0d12] text-orange-100 border-orange-500 shadow-[0_0_30px_rgba(234,88,12,0.3)]'
                : 'bg-[#0d0d12] text-rose-100 border-rose-500 shadow-[0_0_30px_rgba(225,29,72,0.3)]'
            }`}
          >
            <CheckCircle
              className={`w-5 h-5 ${
                lastPurchased === 'SPLINTER' ? 'text-orange-400' : 'text-rose-400'
              }`}
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider">¡Compra registrada!</p>
              <p className="text-[11px] text-gray-400">
                Has seleccionado {lastPurchased === 'SPLINTER' ? 'SPLINTER ($1.500 PESOS)' : 'SPLINTER ETERNAL ($2.500 PESOS)'}. Notificación enviada a Discord 🤖
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rules Modal */}
      <AnimatePresence>
        {isRulesModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050508]/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-[#0d0d12] rounded-3xl border-2 border-orange-600/50 p-5 sm:p-7 shadow-[0_0_60px_rgba(234,88,12,0.25)] space-y-4 relative overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Decorative Glow */}
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-600/20 rounded-full blur-2xl pointer-events-none" />

              <div className="flex items-center justify-between pb-3 border-b border-gray-800">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-orange-600/20 border border-orange-500/30 text-orange-400">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
                      REGLAS DE DINASTIA STORE
                    </h3>
                    <p className="text-[11px] text-gray-400">10 Normas obligatorias para todos los usuarios</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsRulesModalOpen(false)}
                  className="p-2 rounded-xl bg-[#16161e] hover:bg-[#252536] text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Rules List */}
              <div className="space-y-2.5 overflow-y-auto pr-1 custom-scrollbar text-xs">
                {STORE_RULES.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex gap-3 p-3 rounded-2xl bg-[#13131c] border border-gray-800/80 hover:border-orange-900/40 transition-colors"
                  >
                    <div className="flex-shrink-0 w-6 h-6 rounded-lg bg-orange-600/30 text-orange-300 border border-orange-500/40 font-black text-xs flex items-center justify-center">
                      {rule.id}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-200 uppercase tracking-wide text-[11px]">
                        {rule.title}
                      </h4>
                      <p className="text-gray-400 text-[11px] mt-0.5 leading-relaxed">
                        {rule.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Close Button */}
              <button
                onClick={() => setIsRulesModalOpen(false)}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-black text-xs uppercase tracking-widest transition-all cursor-pointer shadow-lg shadow-orange-950/60 border border-orange-400/30"
              >
                ENTENDIDO Y ACEPTADO
              </button>
            </motion.div>
          </div>
        )}

        {/* MODAL: WEBHOOK PROMOCIONAL DE LA TIENDA */}
        {isPromoModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-[#090814] border-2 border-orange-500/80 rounded-3xl p-5 sm:p-7 shadow-[0_0_80px_-10px_rgba(234,88,12,0.45)] flex flex-col gap-5 my-auto max-h-[92vh] overflow-y-auto custom-scrollbar"
            >
              {/* Decorative Glow */}
              <div className="absolute -top-12 -right-12 w-40 h-40 bg-orange-600/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-orange-900/60">
                <div className="flex items-center gap-3.5">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-orange-950 to-amber-950 border border-orange-500/60 text-yellow-400 shadow-md">
                    <Share2 className="w-6 h-6 text-yellow-400 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-2xl font-black uppercase tracking-wider text-yellow-300 flex items-center gap-2">
                      <span>PROMOCIONAR la Pagina</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/40 font-black">
                        📢 DIFUSIÓN
                      </span>
                    </h2>
                    <p className="text-xs text-orange-300/80 font-medium">
                      Publica la promoción oficial con el enlace y catálogo completo de Dinastia Store en Discord.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsPromoModalOpen(false)}
                  className="p-2.5 rounded-2xl bg-orange-950/80 hover:bg-orange-900 border border-orange-700/60 text-orange-300 hover:text-white transition-colors cursor-pointer text-sm font-bold flex items-center justify-center"
                  title="Cerrar modal promocional"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="space-y-4">
                {/* Discord Ticket & Tutorial Webhook Info Banner */}
                <div className="p-3.5 rounded-2xl bg-orange-950/60 border border-orange-500/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-md">
                  <div className="flex items-center gap-2 text-xs font-semibold text-yellow-300">
                    <MessageCircle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                    <span>Si quieres promocionar abrí ticket en el discord:</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setIsTutorialVideoModalOpen(true)}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md shadow-red-950/50 border border-rose-400/40 cursor-pointer active:scale-95"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>TUTORIAL WEBHOOK</span>
                    </button>
                    <a
                      href="https://discord.gg/gQzwUFqvy"
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-extrabold text-[11px] flex items-center gap-1 transition-all flex-shrink-0 shadow-sm"
                    >
                      <span>Discord</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {/* Webhook Input Field with Tutorial Webhook Action */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-xs font-bold text-yellow-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-yellow-400" />
                      <span>URL del Webhook de Discord Promocional</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsTutorialVideoModalOpen(true)}
                      className="text-[11px] font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer transition-colors bg-rose-950/40 px-2.5 py-0.5 rounded-lg border border-rose-800/40"
                    >
                      <PlayCircle className="w-3.5 h-3.5 text-rose-400" />
                      <span>Ver Video Tutorial Webhook</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={promoWebhookUrl}
                    onChange={(e) => setPromoWebhookUrl(e.target.value)}
                    placeholder="Pega aquí la URL de tu Webhook de Discord (https://discord.com/api/webhooks/...)"
                    className="w-full p-3 rounded-xl bg-[#05040a] border border-orange-600/60 text-white text-xs font-mono focus:outline-none focus:border-yellow-400 placeholder-gray-600 shadow-inner"
                  />
                  <p className="text-[11px] text-gray-400 italic">
                    💡 Pega la URL del webhook de tu canal de Discord para difundir la promoción. Si no sabes cómo crearlo, presiona en <strong className="text-rose-400">TUTORIAL WEBHOOK</strong>.
                  </p>
                </div>

                {/* Embed Preview Card */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-orange-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                    <span>Vista Previa del Anuncio Promocional (Discord Embed)</span>
                  </span>

                  <div className="p-4 rounded-2xl bg-[#030208] border-l-4 border-orange-500 border-y border-r border-orange-900/60 space-y-3 text-xs shadow-md">
                    <div className="flex items-center justify-between border-b border-orange-900/40 pb-2">
                      <span className="font-extrabold text-yellow-300 text-sm flex items-center gap-1.5">
                        <Crown className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span>🔥 ¡DINASTIA STORE - LA TIENDA OFICIAL ESTÁ ACTIVA! 🛒</span>
                      </span>
                    </div>

                    <p className="text-gray-300 leading-relaxed font-medium">
                      ¡Bienvenidos a <strong className="text-orange-300">Dinastia Store</strong>! 👑<br />
                      Te invitamos a ingresar a nuestra tienda oficial para adquirir los mejores rangos y membresías exclusivas para potenciar tu experiencia en el juego.
                    </p>

                    <div className="p-2.5 rounded-xl bg-orange-950/40 border border-orange-800/40 text-yellow-400 font-bold font-mono text-[11px] flex items-center gap-1.5 break-all">
                      <ExternalLink className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
                      <span>https://dinastia-store.ai.studio/</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                      <div className="p-2.5 rounded-xl bg-orange-950/60 border border-orange-700/50 space-y-1">
                        <span className="font-black text-orange-300 block">🔥 MEMBRESÍA SPLINTER ($1.000 / MES)</span>
                        <ul className="text-gray-400 list-disc list-inside space-y-0.5 text-[10px]">
                          <li>Multiplicador x2 en stats</li>
                          <li>Comandos exclusivos solo para Splinter</li>
                          <li>Tag exclusivo en Discord y Host</li>
                        </ul>
                      </div>

                      <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-700/50 space-y-1">
                        <span className="font-black text-rose-300 block">👑 SPLINTER ETERNAL ($3.000 PESOS)</span>
                        <ul className="text-gray-400 list-disc list-inside space-y-0.5 text-[10px]">
                          <li>x3 en Stats</li>
                          <li>Todos los beneficios pero permanente</li>
                          <li>Más comandos que el splinter normal</li>
                        </ul>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1 border-t border-orange-950">
                      <span>💳 Alias: axel.friass.mp</span>
                      <span>Dinastia Store Official • By axelto1122</span>
                    </div>
                  </div>
                </div>

                {/* Status Messages */}
                {promoSuccessMsg && (
                  <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/80 text-emerald-300 font-bold text-xs text-center flex items-center justify-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>{promoSuccessMsg}</span>
                  </div>
                )}

                {promoErrorMsg && (
                  <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/80 text-red-300 font-bold text-xs text-center flex items-center justify-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                    <span>{promoErrorMsg}</span>
                  </div>
                )}

                {/* Send Button */}
                <button
                  type="button"
                  onClick={handleSendStorePromo}
                  disabled={isSendingPromo}
                  className="w-full py-3.5 bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-500 hover:from-orange-500 hover:to-yellow-400 text-slate-950 font-black text-sm uppercase tracking-widest rounded-2xl transition-all shadow-xl cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSendingPromo ? 'ENVIANDO PROMOCIÓN A DISCORD...' : '🚀 DIFUNDIR PROMOCIÓN EN DISCORD WEBHOOK'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* MODAL: VIDEO TUTORIAL DE WEBHOOK DE DISCORD */}
        {isTutorialVideoModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-[#090814] border-2 border-rose-500/80 rounded-3xl p-5 sm:p-7 shadow-[0_0_90px_-10px_rgba(225,29,72,0.5)] flex flex-col gap-4 my-auto max-h-[94vh] overflow-y-auto custom-scrollbar"
            >
              {/* Glow accents */}
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-rose-600/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

              {/* Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-rose-900/60">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-rose-950 to-red-950 border border-rose-500/60 text-rose-400 shadow-md">
                    <Video className="w-6 h-6 text-rose-400 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg sm:text-xl font-black uppercase tracking-wider text-rose-200">
                        TUTORIAL WEBHOOK DISCORD
                      </h2>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-black">
                        🎥 VIDEO
                      </span>
                      {isUserOwner(user) && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-yellow-300 border border-yellow-500/50 font-black flex items-center gap-1">
                          👑 ROL OWNER
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-rose-300/80 font-medium">
                      Mira cómo crear y obtener el enlace del Webhook en tu servidor de Discord.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsTutorialVideoModalOpen(false)}
                  className="p-2.5 rounded-2xl bg-rose-950/80 hover:bg-rose-900 border border-rose-700/60 text-rose-300 hover:text-white transition-colors cursor-pointer text-sm font-bold flex items-center justify-center"
                  title="Cerrar video tutorial"
                >
                  ✕
                </button>
              </div>

              {/* Owner Special Control Banner */}
              {isUserOwner(user) && (
                <div className="w-full p-4 rounded-2xl bg-gradient-to-r from-amber-950/95 via-yellow-950/80 to-orange-950/95 border border-yellow-500/70 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3.5 shadow-lg overflow-hidden">
                  <div className="flex items-center gap-2.5 text-xs text-yellow-300 font-bold min-w-0">
                    <Crown className="w-5 h-5 text-yellow-400 flex-shrink-0 animate-bounce" />
                    <div className="min-w-0">
                      <span className="font-extrabold uppercase tracking-wider block text-yellow-200">
                        👑 Panel de Gestión del Owner
                      </span>
                      <span className="text-[11px] text-yellow-400/90 font-normal block leading-tight">
                        Como Owner puedes agregar videos de YouTube, subir archivos de tu carpeta o eliminar el video actual.
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto shrink-0 justify-start lg:justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingTutorialUrl(true);
                        setEditTutorialUrlInput('');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer active:scale-95 border border-red-400"
                    >
                      <Tv className="w-3.5 h-3.5 text-white" />
                      <span>➕ YouTube</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => videoFileInputRef.current?.click()}
                      disabled={isUploadingVideo}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer active:scale-95 disabled:opacity-50 border border-yellow-300"
                    >
                      <FolderUp className="w-3.5 h-3.5 text-black" />
                      <span>{isUploadingVideo ? 'Subiendo...' : '📁 Cargar Video'}</span>
                    </button>
                    {webhookTutorialVideoUrl && (
                      <button
                        type="button"
                        onClick={handleDeleteTutorialVideo}
                        disabled={isSavingTutorialUrl}
                        className="px-3 py-1.5 rounded-xl bg-red-950 hover:bg-red-900 border border-red-600/80 text-red-300 hover:text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer active:scale-95"
                        title="Eliminar video actual del servidor"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        <span>🗑️ Eliminar</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Video Player */}
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border-2 border-rose-900/60 shadow-2xl group">
                {webhookTutorialVideoUrl ? (
                  isDirectOrLocalVideo(webhookTutorialVideoUrl) ? (
                    <video
                      key={webhookTutorialVideoUrl}
                      src={webhookTutorialVideoUrl}
                      controls
                      autoPlay
                      playsInline
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <iframe
                      src={getEmbedVideoUrl(webhookTutorialVideoUrl)}
                      title="Tutorial Webhook Discord"
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  )
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 text-gray-400 space-y-3 bg-[#04020a]">
                    <Film className="w-12 h-12 text-rose-500 opacity-60 animate-pulse" />
                    <div>
                      <p className="text-sm font-bold text-white">No hay ningún video configurado actualmente.</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {isUserOwner(user)
                          ? '👑 Como Owner, puedes agregar un video de YouTube o cargar un video desde tu computadora.'
                          : 'El administrador o dueño aún no ha cargado el video tutorial.'}
                      </p>
                    </div>
                    {isUserOwner(user) && (
                      <div className="flex items-center gap-2 pt-1 flex-wrap justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingTutorialUrl(true);
                            setEditTutorialUrlInput('https://www.youtube.com/watch?v=');
                          }}
                          className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
                        >
                          <Tv className="w-3.5 h-3.5" />
                          <span>➕ Agregar Video de YouTube</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => videoFileInputRef.current?.click()}
                          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
                        >
                          <FolderUp className="w-3.5 h-3.5" />
                          <span>📁 Subir desde Archivo</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Source Badge */}
                {webhookTutorialVideoUrl && (
                  <div className="absolute top-3 left-3 pointer-events-none">
                    {isDirectOrLocalVideo(webhookTutorialVideoUrl) ? (
                      <span className="px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-rose-500/50 text-[10px] font-bold text-rose-300 flex items-center gap-1.5 shadow-md">
                        <HardDrive className="w-3 h-3 text-rose-400" />
                        <span>{uploadedVideoFileName || 'Video subido desde archivos'}</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-rose-500/50 text-[10px] font-bold text-yellow-300 flex items-center gap-1.5 shadow-md">
                        <Tv className="w-3 h-3 text-yellow-400" />
                        <span>Video Web / YouTube</span>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons Under Video */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Hidden File Input */}
                  <input
                    ref={videoFileInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-matroska,video/*"
                    onChange={handleVideoFileChange}
                    className="hidden"
                  />

                  {/* Upload From Folder Button */}
                  <button
                    type="button"
                    onClick={() => videoFileInputRef.current?.click()}
                    disabled={isUploadingVideo}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-rose-950/60 border border-rose-400/50 transition-all cursor-pointer disabled:opacity-50 active:scale-95"
                  >
                    {isUploadingVideo ? (
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                    ) : (
                      <FolderUp className="w-4 h-4 text-white" />
                    )}
                    <span>{isUploadingVideo ? 'Subiendo video...' : '📁 Cargar Video desde mi Carpeta'}</span>
                  </button>

                  {/* Add / Edit YouTube Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingTutorialUrl(!isEditingTutorialUrl);
                      if (!isEditingTutorialUrl) {
                        setEditTutorialUrlInput(webhookTutorialVideoUrl || '');
                      }
                      setTutorialSaveSuccess('');
                      setTutorialSaveError('');
                    }}
                    className="px-3.5 py-2.5 rounded-xl bg-[#140f24] hover:bg-[#1e1736] text-rose-300 hover:text-rose-100 font-bold text-xs flex items-center gap-1.5 border border-rose-800/60 transition-all cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-rose-400" />
                    <span>
                      {isEditingTutorialUrl
                        ? 'Cerrar Opciones de Enlace'
                        : isUserOwner(user)
                        ? '➕ Agregar / Cambiar Video de YouTube'
                        : '🔗 Opciones / Cambiar Enlace Web'}
                    </span>
                  </button>

                  {/* Owner Delete Button */}
                  {isUserOwner(user) && webhookTutorialVideoUrl && (
                    <button
                      type="button"
                      onClick={handleDeleteTutorialVideo}
                      disabled={isSavingTutorialUrl}
                      className="px-3.5 py-2.5 rounded-xl bg-red-950/90 hover:bg-red-900 border border-red-700/70 text-red-300 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      <span>🗑️ Eliminar Video</span>
                    </button>
                  )}
                </div>

                {!isDirectOrLocalVideo(webhookTutorialVideoUrl) && webhookTutorialVideoUrl && (
                  <a
                    href={webhookTutorialVideoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 hover:text-white font-bold text-xs flex items-center gap-1.5 border border-rose-800/40 transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Ver en YouTube</span>
                  </a>
                )}
              </div>

              {/* Upload Status / Alerts */}
              {isUploadingVideo && (
                <div className="p-3.5 rounded-2xl bg-rose-950/70 border border-rose-500/70 text-rose-200 text-xs flex items-center gap-3 animate-pulse">
                  <Loader2 className="w-5 h-5 text-rose-400 animate-spin flex-shrink-0" />
                  <div>
                    <span className="font-bold block">Subiendo archivo de video al servidor...</span>
                    <span className="text-[11px] text-rose-300/80">
                      El video se guardará en los archivos permanentes de la página para que no se pierda al republicar.
                    </span>
                  </div>
                </div>
              )}

              {tutorialSaveSuccess && (
                <div className="p-3 rounded-2xl bg-emerald-950/80 border border-emerald-500/80 text-emerald-300 font-bold text-xs flex items-center gap-2.5 shadow-md">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{tutorialSaveSuccess}</span>
                </div>
              )}

              {tutorialSaveError && (
                <div className="p-3 rounded-2xl bg-red-950/80 border border-red-500/80 text-red-300 font-bold text-xs flex items-center gap-2.5 shadow-md">
                  <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <span>{tutorialSaveError}</span>
                </div>
              )}

              {/* Drag & Drop Zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingVideoFile(true);
                }}
                onDragLeave={() => setIsDraggingVideoFile(false)}
                onDrop={handleVideoDrop}
                onClick={() => videoFileInputRef.current?.click()}
                className={`p-4 rounded-2xl border-2 border-dashed transition-all text-center cursor-pointer flex flex-col items-center justify-center gap-2 ${
                  isDraggingVideoFile
                    ? 'border-rose-400 bg-rose-950/80 scale-[1.01]'
                    : 'border-rose-900/60 bg-[#080512] hover:bg-[#0f0a20] hover:border-rose-600/70'
                }`}
              >
                <FileVideo className="w-7 h-7 text-rose-400" />
                <div className="space-y-0.5">
                  <p className="text-xs font-extrabold text-rose-200">
                    Arrastra y suelta tu archivo de video aquí, o <span className="text-amber-400 underline">haz clic para examinar tus carpetas</span>
                  </p>
                  <p className="text-[10px] text-gray-400">
                    Formatos soportados: MP4, WebM, MOV, MKV. Guardado permanente en el servidor.
                  </p>
                </div>
              </div>

              {/* URL Editor Section */}
              {isEditingTutorialUrl && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleSaveTutorialUrl}
                  className="p-4 rounded-2xl bg-[#0c0818] border border-rose-600/50 space-y-3 shadow-inner"
                >
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Tv className="w-3.5 h-3.5 text-rose-400" />
                      <span>{isUserOwner(user) ? '👑 Agregar / Guardar Video de YouTube o Web' : 'Ingresar URL de Video (YouTube / Web)'}</span>
                    </label>
                    <span className="text-[10px] text-gray-400 font-mono bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800/40">
                      💾 Guardado permanente
                    </span>
                  </div>

                  <input
                    type="text"
                    value={editTutorialUrlInput}
                    onChange={(e) => setEditTutorialUrlInput(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full p-3 rounded-xl bg-[#04020a] border border-rose-700/60 text-white text-xs font-mono focus:outline-none focus:border-rose-400 placeholder-gray-600 shadow-inner"
                  />

                  <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
                    <p className="text-[11px] text-gray-400 italic">
                      Pega cualquier enlace de YouTube o video web para guardarlo en la base de datos permanente.
                    </p>
                    <div className="flex items-center gap-2">
                      {isUserOwner(user) && webhookTutorialVideoUrl && (
                        <button
                          type="button"
                          onClick={handleDeleteTutorialVideo}
                          disabled={isSavingTutorialUrl}
                          className="px-3.5 py-2 rounded-xl bg-red-950 hover:bg-red-900 border border-red-600 text-red-300 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-400" />
                          <span>Eliminar</span>
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={isSavingTutorialUrl}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md transition-all cursor-pointer flex-shrink-0 disabled:opacity-50"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{isSavingTutorialUrl ? 'Guardando...' : 'Guardar Video de YouTube'}</span>
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}

              {/* Instructions Summary */}
              <div className="p-3.5 rounded-2xl bg-[#070510] border border-rose-900/40 text-xs text-gray-300 space-y-1.5">
                <span className="font-extrabold text-yellow-300 block flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                  Pasos rápidos para tu Webhook en Discord:
                </span>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-gray-400 pl-1">
                  <li>En Discord, ve a los <strong>Ajustes del Canal</strong> donde quieras promocionar.</li>
                  <li>Selecciona la pestaña <strong>Integraciones</strong> y haz clic en <strong>Webhooks</strong>.</li>
                  <li>Crea un <strong>Nuevo Webhook</strong> y haz clic en <strong>Copiar URL del Webhook</strong>.</li>
                  <li>Vuelve a la tienda, pega la URL en <strong>Promocionar la Página</strong> y presiona <strong>Difundir</strong>.</li>
                </ol>
              </div>
            </motion.div>
          </div>
        )}

        {/* VENTANA GRANDE: SECCIÓN DE ADMIN & STAFF */}
        {isAdminChatModalOpen && canPostAnnouncement(user) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl bg-[#040a08] border-2 border-emerald-500/80 rounded-3xl p-5 sm:p-7 shadow-[0_0_80px_-10px_rgba(16,185,129,0.45)] flex flex-col gap-5 my-auto max-h-[92vh] overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-emerald-900/60">
                <div className="flex items-center gap-3.5">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-950 to-teal-950 border border-emerald-600/70 text-emerald-400 shadow-md">
                    <ShieldCheck className="w-7 h-7 text-emerald-400 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-2xl font-black uppercase tracking-wider text-emerald-200 flex items-center gap-2 flex-wrap">
                      <span>SECCIÓN DE ADMIN & STAFF</span>
                      <span className="text-[10px] sm:text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-extrabold">
                        {isUserOwner(user) ? '👑 OWNER & ADMINS' : '🛡️ EXCLUSIVO STAFF'}
                      </span>
                    </h2>
                    <p className="text-xs text-emerald-400/80 font-medium">
                      Panel integral: Chat privado de administradores, consola de comandos y asignación de roles.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsAdminChatModalOpen(false)}
                  className="p-2.5 rounded-2xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-300 hover:text-white transition-colors cursor-pointer text-sm font-bold flex items-center justify-center"
                  title="Cerrar ventana de administración"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body: Two Column Grid */}
              <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-2 gap-5 p-1 custom-scrollbar">
                
                {/* COL 1: CHAT EXCLUSIVO DE ADMINS */}
                <div className="flex flex-col justify-between gap-3 bg-[#020705] border border-emerald-900/60 rounded-2xl p-4 shadow-inner">
                  <div className="flex items-center justify-between border-b border-emerald-900/40 pb-2.5">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4.5 h-4.5 text-teal-400" />
                      <h3 className="text-xs font-black uppercase tracking-wider text-teal-200">
                        Chat Privado del Staff
                      </h3>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800 font-bold">
                      {adminMessages.length} msgs
                    </span>
                  </div>

                  {/* Chat Feed */}
                  <div className="flex-1 overflow-y-auto max-h-[38vh] min-h-[200px] p-3 rounded-xl bg-[#050e0a] border border-emerald-950 text-xs space-y-2.5 custom-scrollbar">
                    {adminMessages.length === 0 ? (
                      <div className="text-center py-12 text-teal-600 text-xs italic">
                        No hay mensajes aún en el Chat de Admins. ¡Escribe el primero!
                      </div>
                    ) : (
                      adminMessages.map((msg) => (
                        <div key={msg.id} className="p-3 rounded-xl bg-[#081712] border border-emerald-900/40 space-y-1 shadow-sm">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-extrabold text-teal-300 flex items-center gap-1.5">
                              <span>{msg.author}</span>
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 border border-emerald-700/60 text-emerald-300 font-black">
                                {msg.badge}
                              </span>
                            </span>
                            <span className="text-gray-500 text-[10px]">
                              {new Date(msg.timestamp).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-gray-200 leading-relaxed font-medium break-words">
                            {msg.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Chat Input */}
                  <form onSubmit={handlePostAdminMessage} className="space-y-1.5 pt-2 border-t border-emerald-900/40">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={adminChatText}
                        onChange={(e) => setAdminChatText(e.target.value)}
                        placeholder="Mensaje privado para el staff..."
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#050e0a] border border-emerald-800/60 text-teal-200 text-xs focus:outline-none focus:border-teal-400 placeholder-gray-600"
                      />
                      <button
                        type="submit"
                        disabled={isPostingAdminChat}
                        className="px-4 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5 flex-shrink-0"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>{isPostingAdminChat ? 'ENVIANDO...' : 'ENVIAR'}</span>
                      </button>
                    </div>
                    {adminChatError && <p className="text-[10px] text-red-400 font-bold text-center">{adminChatError}</p>}
                  </form>
                </div>

                {/* COL 2: CONSOLA DE COMANDOS & ROLES */}
                <div className="flex flex-col justify-between gap-3 bg-[#020705] border border-emerald-900/60 rounded-2xl p-4 shadow-inner">
                  <div className="flex items-center justify-between border-b border-emerald-900/40 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4.5 h-4.5 text-emerald-400" />
                      <h3 className="text-xs font-black uppercase tracking-wider text-emerald-200">
                        Consola de Comandos & Roles
                      </h3>
                    </div>
                    <span className="text-[10px] text-emerald-400 font-extrabold uppercase">
                      {isUserOwner(user) ? '👑 ROL OWNER' : '🛡️ ROL ADMIN'}
                    </span>
                  </div>

                  {/* Terminal Log */}
                  <div className="flex-1 overflow-y-auto max-h-[20vh] min-h-[110px] p-2.5 rounded-xl bg-[#050e0a] border border-emerald-950 font-mono text-[11px] space-y-1 custom-scrollbar">
                    {commandLogs.map((log) => (
                      <div key={log.id} className="leading-tight break-all">
                        <span className="text-gray-500 text-[10px] mr-1.5">[{log.time}]</span>
                        {log.type === 'cmd' && <span className="text-yellow-400 font-bold">{log.text}</span>}
                        {log.type === 'success' && <span className="text-emerald-400 font-bold">{log.text}</span>}
                        {log.type === 'error' && <span className="text-red-400 font-bold">{log.text}</span>}
                        {log.type === 'info' && <span className="text-emerald-200/90">{log.text}</span>}
                      </div>
                    ))}
                  </div>

                  {/* Registered Users List */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Gestión de Administradores Registrados</span>
                      </span>
                      <span className="text-gray-400 font-normal">
                        {allUsers.filter((u) => !u.isGuest).length} usuarios
                      </span>
                    </div>

                    <div className="max-h-28 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                      {allUsers.filter((u) => !u.isGuest).length === 0 ? (
                        <div className="text-[10px] text-gray-500 italic p-2.5 bg-[#050e0a] rounded-xl text-center border border-emerald-900/30">
                          No hay otros usuarios registrados en el sistema.
                        </div>
                      ) : (
                        allUsers
                          .filter((u) => !u.isGuest)
                          .map((u) => {
                            const userIsAdmin = isUserAdmin(u);
                            const userIsOwner = isUserOwner(u);

                            return (
                              <div
                                key={u.email}
                                className="p-2.5 rounded-xl bg-[#081712] border border-emerald-900/40 flex items-center justify-between gap-2 text-[11px]"
                              >
                                <div className="truncate flex-1">
                                  <div className="font-bold text-gray-200 truncate flex items-center gap-1">
                                    <span>{u.name || u.email.split('@')[0]}</span>
                                    {userIsOwner && <span className="text-[9px] text-yellow-400 font-extrabold">👑 OWNER</span>}
                                    {!userIsOwner && userIsAdmin && <span className="text-[9px] text-emerald-400 font-extrabold">🛡️ ADMIN</span>}
                                  </div>
                                  <div className="text-[9px] text-gray-400 truncate">{u.email}</div>
                                </div>

                                {!userIsOwner && (
                                  <button
                                    onClick={() => handleToggleAdminStatus(u.email, !userIsAdmin)}
                                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer ${
                                      userIsAdmin
                                        ? 'bg-red-950/80 hover:bg-red-900 text-red-300 border border-red-800/60'
                                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                                    }`}
                                  >
                                    {userIsAdmin ? 'Quitar Admin ❌' : 'Dar Admin 🛡️'}
                                  </button>
                                )}
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>

                  {/* OWNER VIDEO TUTORIAL MANAGEMENT CARD */}
                  <div className="p-3 rounded-2xl bg-[#06140e] border border-emerald-600/60 space-y-2 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-emerald-300 flex items-center gap-1.5">
                        <Video className="w-4 h-4 text-emerald-400" />
                        <span>Gestor de Video Tutorial (Owner)</span>
                      </span>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                        {isDirectOrLocalVideo(webhookTutorialVideoUrl) ? '📁 Video Local' : '🌐 Enlace Web'}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-300 truncate font-mono bg-[#030906] px-2.5 py-1 rounded-lg border border-emerald-900/50">
                      {uploadedVideoFileName ? `Archivo: ${uploadedVideoFileName}` : `URL: ${webhookTutorialVideoUrl || 'Sin video configurado'}`}
                    </p>
                    <div className="flex items-center gap-2 pt-0.5 flex-wrap sm:flex-nowrap">
                      <button
                        type="button"
                        onClick={() => videoFileInputRef.current?.click()}
                        disabled={isUploadingVideo}
                        className="flex-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all disabled:opacity-50 active:scale-95"
                      >
                        {isUploadingVideo ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <FolderUp className="w-3.5 h-3.5" />
                        )}
                        <span>{isUploadingVideo ? 'Subiendo...' : '📁 Subir Archivo'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const newYt = prompt('Ingresa el enlace del Video de YouTube para el tutorial:', webhookTutorialVideoUrl || '');
                          if (newYt !== null && newYt.trim()) {
                            saveTutorialUrlDirect(newYt.trim());
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-red-950 hover:bg-red-900 border border-red-700/60 text-red-300 hover:text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-all"
                        title="Agregar o cambiar enlace de YouTube"
                      >
                        <Tv className="w-3 h-3 text-red-400" />
                        <span>➕ YouTube</span>
                      </button>
                      {webhookTutorialVideoUrl && (
                        <button
                          type="button"
                          onClick={handleDeleteTutorialVideo}
                          className="px-2.5 py-1.5 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-800/80 text-red-400 hover:text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-all"
                          title="Eliminar video tutorial actual"
                        >
                          <Trash2 className="w-3 h-3 text-red-400" />
                          <span>Borrar</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setIsTutorialVideoModalOpen(true)}
                        className="px-3 py-1.5 rounded-xl bg-teal-950/80 hover:bg-teal-900 border border-teal-700/60 text-teal-300 hover:text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <Play className="w-3 h-3 fill-teal-300" />
                        <span>Abrir</span>
                      </button>
                    </div>
                  </div>

                  {/* Command Input Form */}
                  <form onSubmit={handleExecuteCommand} className="flex gap-1.5 pt-2 border-t border-emerald-900/40">
                    <input
                      type="text"
                      value={commandInput}
                      onChange={(e) => setCommandInput(e.target.value)}
                      placeholder="/admin dar correo@gmail.com"
                      className="flex-1 px-3 py-2 rounded-xl bg-[#050e0a] border border-emerald-800/60 text-emerald-200 text-xs font-mono focus:outline-none focus:border-emerald-400 placeholder-gray-600"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-1 flex-shrink-0"
                    >
                      <Command className="w-3.5 h-3.5" />
                      <span>Ejecutar</span>
                    </button>
                  </form>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Decorative Accent Bottom Lines */}
      <div className="relative z-0 w-full px-12 flex justify-between opacity-30 my-2 pointer-events-none">
        <div className="h-[1px] w-1/3 bg-gradient-to-r from-transparent to-purple-500" />
        <div className="h-[1px] w-1/3 bg-gradient-to-l from-transparent to-yellow-500" />
      </div>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-4xl py-3 text-center text-[11px] text-gray-600 border-t border-gray-900/60 mt-2 uppercase tracking-wider">
        PAGINA mega pro de LA DINASTIA OWNER bý AXELTO1122 in DISCORD
      </footer>
    </div>
  );
}
