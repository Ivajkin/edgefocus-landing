// Calm-authority CRO & lead capture for EdgeFocus landing pages.
// Respects frequency caps (7-day snooze), suppresses proactive prompts if storage
// is unavailable or a conversion CTA was already used, and never shows exit-intent on touch devices.
(function (window, document) {
  'use strict';

  const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;
  const FLOAT_KEY = 'edgefocus-cro-float-snooze-v1';
  const EXIT_KEY = 'edgefocus-cro-exit-snooze-v1';
  const BRIEF_TEMPLATES = {
    en: {
      intro: 'Hi Timothy! Interested in EdgeFocus',
      tier: { executive: 'Executive ($200/mo)', business: 'Business ($25/user/mo)', enterprise: 'Enterprise / Sovereign' },
      size: { solo: 'Solo / Founder', small: '2–15 people', mid: '16–50 people', large: '50+ / Organization' },
      focus: { mcp: 'Multi-agent MCP (Claude / Codex)', team: 'Team commitments & CRM', sovereign: 'On-premise / SSO / Security' },
      labels: { tier: 'Plan', size: 'Scale', focus: 'Priority' },
    },
    ru: {
      intro: 'Привет, Тимофей! Интересует EdgeFocus',
      tier: { executive: 'Executive (17 600 ₽/мес)', business: 'Business (2 200 ₽/уч./мес)', enterprise: 'Enterprise / Свой контур' },
      size: { solo: 'Основатель / лично', small: '2–15 человек', mid: '16–50 человек', large: '50+ / Компания' },
      focus: { mcp: 'Мультиагентный MCP (Claude / Codex)', team: 'Командные обязательства и CRM', sovereign: 'Локальный контур / SSO / Безопасность' },
      labels: { tier: 'Тариф', size: 'Масштаб', focus: 'Фокус' },
    },
    ar: {
      intro: 'مرحبًا تيموفي، مهتم بمنصة EdgeFocus',
      tier: { executive: 'Executive ($200/شهريًا)', business: 'Business ($25/مستخدم)', enterprise: 'Enterprise / نشر خاص' },
      size: { solo: 'مؤسس / فردي', small: '2–15 شخصًا', mid: '16–50 شخصًا', large: '+50 / مؤسسة' },
      focus: { mcp: 'وكلاء MCP متعددون (Claude / Codex)', team: 'التزامات الفريق وCRM', sovereign: 'نشر محلي / SSO / أمان' },
      labels: { tier: 'الخطة', size: 'الحجم', focus: 'الأولوية' },
    },
    zh: {
      intro: '你好 Timothy，我想了解 EdgeFocus',
      tier: { executive: 'Executive ($200/月)', business: 'Business ($25/成员/月)', enterprise: 'Enterprise / 私有部署' },
      size: { solo: '创始人 / 个人', small: '2–15 人', mid: '16–50 人', large: '50+ 人 / 组织' },
      focus: { mcp: '多智能体 MCP (Claude / Codex)', team: '团队承诺与 CRM', sovereign: '私有部署 / SSO / 安全治理' },
      labels: { tier: '套餐', size: '规模', focus: '重点' },
    },
  };

  function emit(event, placement, action) {
    document.dispatchEvent(new CustomEvent('edgefocus:cro', {
      detail: { event, placement, action },
    }));
  }

  function storageAvailable() {
    try {
      const probe = '__ef_cro_probe__';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return true;
    } catch (_) {
      return false;
    }
  }

  function isSnoozed(key) {
    try {
      const until = Number(window.localStorage.getItem(key) || '0');
      return Number.isFinite(until) && until > Date.now();
    } catch (_) {
      return true;
    }
  }

  function snooze(key) {
    try {
      window.localStorage.setItem(key, String(Date.now() + SNOOZE_MS));
    } catch (_) { /* Degrade gracefully when storage is unavailable. */ }
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
      dialog.classList.add('is-open');
    }
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      dialog.classList.remove('is-open');
    }
  }

  function init() {
    const leadModal = document.querySelector('#cro-lead-modal');
    const exitModal = document.querySelector('#cro-exit');
    const floatCard = document.querySelector('#cro-float');
    if (!leadModal && !exitModal && !floatCard) return;

    const canPersist = storageAvailable();
    const state = {
      tier: 'executive',
      size: 'solo',
      focus: 'mcp',
      converted: false,
      heroVisible: true,
      finalVisible: false,
      pricingReached: false,
      demoEngaged: false,
      floatShown: false,
      exitShown: false,
      maxScrollY: 0,
      lastPointerY: Infinity,
      movingUp: false,
      startedAt: Date.now(),
    };

    const lang = () => {
      const code = String(document.documentElement.lang || 'en').split('-')[0].toLowerCase();
      return BRIEF_TEMPLATES[code] ? code : 'en';
    };

    function buildBriefText() {
      const tpl = BRIEF_TEMPLATES[lang()];
      return [
        `${tpl.intro} (${tpl.tier[state.tier]}).`,
        `${tpl.labels.size}: ${tpl.size[state.size]} · ${tpl.labels.focus}: ${tpl.focus[state.focus]}.`,
      ].join('\n');
    }

    function syncLeadModal() {
      if (!leadModal) return;
      leadModal.querySelectorAll('[data-cro-select]').forEach(btn => {
        const group = btn.dataset.croSelect;
        const active = state[group] === btn.dataset.croValue;
        btn.setAttribute('aria-pressed', String(active));
        btn.classList.toggle('is-active', active);
      });
      const brief = buildBriefText();
      const preview = leadModal.querySelector('#cro-brief-preview');
      if (preview) preview.textContent = brief;
      const tgLink = leadModal.querySelector('#cro-tg-submit');
      if (tgLink) {
        tgLink.href = 'https://t.me/TimothyIvaikin?text=' + encodeURIComponent(brief);
      }
      const copyBtn = leadModal.querySelector('#cro-copy-brief');
      if (copyBtn) copyBtn.classList.remove('is-copied');
    }

    function openLeadModal(tier) {
      if (!leadModal) return;
      if (['executive', 'business', 'enterprise'].includes(tier)) {
        state.tier = tier;
        if (tier === 'executive') state.size = 'solo';
        else if (tier === 'business' && state.size === 'solo') state.size = 'small';
        else if (tier === 'enterprise') {
          state.size = 'large';
          state.focus = 'sovereign';
        }
      }
      if (exitModal && exitModal.open) closeDialog(exitModal);
      hideFloat(false);
      syncLeadModal();
      openDialog(leadModal);
      emit('cro_prompt_view', 'modal', 'modal-open');
    }

    // Intercept Executive / Business / Enterprise clicks into the calm lead-capture modal.
    document.addEventListener('click', event => {
      const trigger = event.target?.closest?.('a[data-cro-tier], button[data-cro-tier]');
      if (!trigger || !leadModal) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button === 1) return;
      event.preventDefault();
      openLeadModal(trigger.dataset.croTier);
    });

    if (leadModal) {
      leadModal.addEventListener('cancel', () => {
        emit('cro_prompt_dismiss', 'modal', 'dismiss');
      });
      leadModal.addEventListener('click', event => {
        if (event.target === leadModal) {
          closeDialog(leadModal);
          emit('cro_prompt_dismiss', 'modal', 'dismiss');
          return;
        }
        const option = event.target?.closest?.('button[data-cro-select]');
        if (option) {
          const group = option.dataset.croSelect;
          const value = option.dataset.croValue;
          if (['tier', 'size', 'focus'].includes(group) && value) {
            state[group] = value;
            syncLeadModal();
          }
          return;
        }
        if (event.target?.closest?.('[data-cro-close]')) {
          closeDialog(leadModal);
          emit('cro_prompt_dismiss', 'modal', 'dismiss');
        }
      });

      const tgSubmit = leadModal.querySelector('#cro-tg-submit');
      if (tgSubmit) {
        tgSubmit.addEventListener('click', () => {
          state.converted = true;
          emit('cro_lead_brief', 'modal', 'contact');
        });
      }

      const copyBtn = leadModal.querySelector('#cro-copy-brief');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          const brief = buildBriefText();
          try {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
              await navigator.clipboard.writeText(brief);
              copyBtn.classList.add('is-copied');
              emit('cro_lead_brief', 'modal', 'brief-copy');
              window.setTimeout(() => copyBtn.classList.remove('is-copied'), 2200);
            }
          } catch (_) { /* Clipboard access is optional. */ }
        });
      }
    }

    // Track primary conversions so proactive prompts stay out of the way.
    document.addEventListener('click', event => {
      const anchor = event.target?.closest?.('a[data-cta]');
      if (!anchor) return;
      if (['signup', 'plans', 'contact'].includes(anchor.dataset.cta) && !anchor.dataset.croTier) {
        state.converted = true;
        hideFloat(false);
      }
    });

    document.addEventListener('edgefocus:demo', () => {
      state.demoEngaged = true;
      evaluateFloat();
    });

    document.addEventListener('edgefocus:locale', syncLeadModal);

    // Floating contextual prompt (#cro-float)
    function hideFloat(recordSnooze) {
      if (!floatCard || floatCard.hidden) return;
      floatCard.hidden = true;
      floatCard.classList.remove('is-visible');
      if (recordSnooze) {
        snooze(FLOAT_KEY);
        emit('cro_prompt_dismiss', 'float', 'dismiss');
      }
    }

    function updateFloatContext() {
      if (!floatCard) return;
      const pricingCopy = floatCard.querySelector('[data-cro-mode="pricing"]');
      const defaultCopy = floatCard.querySelector('[data-cro-mode="default"]');
      if (pricingCopy && defaultCopy) {
        pricingCopy.hidden = !state.pricingReached;
        defaultCopy.hidden = state.pricingReached;
      }
    }

    function evaluateFloat() {
      if (!floatCard || !canPersist || state.converted || isSnoozed(FLOAT_KEY)) return;
      if ((leadModal && leadModal.open) || (exitModal && exitModal.open)) {
        hideFloat(false);
        return;
      }
      if (state.heroVisible || state.finalVisible) {
        hideFloat(false);
        return;
      }
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = window.scrollY / scrollable;
      const dwellMs = Date.now() - state.startedAt;
      const eligible = ratio >= 0.38 || (state.demoEngaged && dwellMs >= 15000);
      if (!eligible) return;

      updateFloatContext();
      if (floatCard.hidden) {
        floatCard.hidden = false;
        floatCard.classList.add('is-visible');
        if (!state.floatShown) {
          state.floatShown = true;
          emit('cro_prompt_view', 'float', 'view');
        }
      }
    }

    if (floatCard) {
      floatCard.addEventListener('click', event => {
        if (event.target?.closest?.('[data-cro-close]')) {
          hideFloat(true);
        }
      });
    }

    if (typeof window.IntersectionObserver === 'function') {
      const hero = document.querySelector('.hero');
      const finalCta = document.querySelector('.final-cta');
      const pricing = document.querySelector('#pricing');
      if (hero) {
        new window.IntersectionObserver(entries => {
          state.heroVisible = entries.some(e => e.isIntersecting);
          evaluateFloat();
        }, { threshold: 0.1 }).observe(hero);
      }
      if (finalCta) {
        new window.IntersectionObserver(entries => {
          state.finalVisible = entries.some(e => e.isIntersecting);
          evaluateFloat();
        }, { threshold: 0.15 }).observe(finalCta);
      }
      if (pricing) {
        new window.IntersectionObserver(entries => {
          if (entries.some(e => e.isIntersecting)) {
            state.pricingReached = true;
            updateFloatContext();
          }
        }, { threshold: 0.15 }).observe(pricing);
      }
    }

    let scrollTimer = null;
    window.addEventListener('scroll', () => {
      if (window.scrollY > state.maxScrollY) state.maxScrollY = window.scrollY;
      if (scrollTimer) return;
      scrollTimer = window.setTimeout(() => {
        scrollTimer = null;
        evaluateFloat();
      }, 150);
    }, { passive: true });

    // Desktop-only exit-intent soft card (#cro-exit)
    if (exitModal) {
      exitModal.addEventListener('cancel', () => {
        snooze(EXIT_KEY);
        emit('cro_prompt_dismiss', 'exit', 'dismiss');
      });
      exitModal.addEventListener('click', event => {
        if (event.target === exitModal || event.target?.closest?.('[data-cro-close]')) {
          closeDialog(exitModal);
          snooze(EXIT_KEY);
          emit('cro_prompt_dismiss', 'exit', 'dismiss');
        }
      });

      const isDesktopFinePointer = () =>
        window.innerWidth >= 900 &&
        typeof window.matchMedia === 'function' &&
        (window.matchMedia('(any-pointer: fine)').matches || window.matchMedia('(pointer: fine)').matches);

      document.addEventListener('mousemove', event => {
        if (typeof event.clientY !== 'number') return;
        state.movingUp = event.clientY < state.lastPointerY;
        state.lastPointerY = event.clientY;
      }, { passive: true });

      function tryTriggerExit(event) {
        if (!canPersist || state.exitShown || state.converted || !isDesktopFinePointer()) return;
        if (isSnoozed(EXIT_KEY)) return;
        if ((leadModal && leadModal.open) || exitModal.open) return;

        const y = typeof event.clientY === 'number' ? event.clientY : Infinity;
        const nearTop = y <= 36 || (y <= 90 && state.movingUp && state.lastPointerY <= 140);
        if (!nearTop) return;

        const engaged = (Date.now() - state.startedAt >= 5000) || state.demoEngaged || state.maxScrollY >= 120;
        if (!engaged) return;

        state.exitShown = true;
        snooze(EXIT_KEY);
        hideFloat(false);
        openDialog(exitModal);
        emit('cro_prompt_view', 'exit', 'view');
      }

      document.documentElement.addEventListener('mouseleave', tryTriggerExit);
      document.addEventListener('mouseout', event => {
        if (event.relatedTarget === null && !event.toElement) {
          tryTriggerExit(event);
        }
      });
    }

    syncLeadModal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(window, document);
