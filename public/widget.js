(function() {
  'use strict';
  
  const HiChroneyWidget = {
    init: function(config) {
      if (!config || !config.businessAccountId) {
        console.error('[Hi Chroney] businessAccountId is required');
        return;
      }

      this.config = {
        businessAccountId: config.businessAccountId,
        chatColor: config.chatColor || '#9333ea',
        chatColorEnd: config.chatColorEnd || '#3b82f6',
        buttonStyle: config.buttonStyle || 'circular',
        buttonAnimation: config.buttonAnimation || 'pulse',
        welcomeMessageType: config.welcomeMessageType || 'ai_generated',
        ...config
      };

      this.createWidget();
    },

    createWidget: function() {
      const baseUrl = this.getBaseUrl();
      
      // Create container
      const container = document.createElement('div');
      container.id = 'hichroney-widget-container';
      container.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 999999;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;

      // Create iframe for the chat widget
      const iframe = document.createElement('iframe');
      iframe.id = 'hichroney-widget-iframe';
      iframe.style.cssText = `
        display: none;
        position: fixed;
        bottom: 90px;
        right: 20px;
        width: 380px;
        height: 600px;
        max-height: calc(100vh - 120px);
        border: none;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        z-index: 999998;
      `;
      
      // Build iframe URL with config
      const iframeUrl = new URL(`${baseUrl}/widget/chat`);
      iframeUrl.searchParams.set('businessAccountId', this.config.businessAccountId);
      iframeUrl.searchParams.set('chatColor', this.config.chatColor);
      iframeUrl.searchParams.set('chatColorEnd', this.config.chatColorEnd);
      iframeUrl.searchParams.set('buttonStyle', this.config.buttonStyle);
      iframeUrl.searchParams.set('buttonAnimation', this.config.buttonAnimation);
      iframeUrl.searchParams.set('welcomeMessageType', this.config.welcomeMessageType);
      
      iframe.src = iframeUrl.toString();

      // Create chat button
      const button = document.createElement('button');
      button.id = 'hichroney-widget-button';
      button.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      `;
      
      const gradientStyle = `linear-gradient(135deg, ${this.config.chatColor}, ${this.config.chatColorEnd})`;
      const buttonAnimationStyle = this.config.buttonAnimation === 'pulse' ? 
        'animation: hichroney-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;' : '';
      
      button.style.cssText = `
        width: 60px;
        height: 60px;
        border-radius: ${this.config.buttonStyle === 'circular' ? '50%' : '12px'};
        background: ${gradientStyle};
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        transition: transform 0.2s, box-shadow 0.2s;
        ${buttonAnimationStyle}
      `;

      // Add pulse animation
      if (this.config.buttonAnimation === 'pulse') {
        const style = document.createElement('style');
        style.textContent = `
          @keyframes hichroney-pulse {
            0%, 100% { box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); }
            50% { box-shadow: 0 4px 20px rgba(147, 51, 234, 0.4); }
          }
        `;
        document.head.appendChild(style);
      }

      // Button hover effect
      button.addEventListener('mouseenter', () => {
        button.style.transform = 'scale(1.05)';
        button.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.2)';
      });
      button.addEventListener('mouseleave', () => {
        button.style.transform = 'scale(1)';
        button.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
      });

      // Toggle widget
      let isOpen = false;
      button.addEventListener('click', () => {
        isOpen = !isOpen;
        iframe.style.display = isOpen ? 'block' : 'none';
        button.innerHTML = isOpen ? 
          `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>` :
          `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>`;
      });

      // Append elements
      container.appendChild(button);
      document.body.appendChild(container);
      document.body.appendChild(iframe);
    },

    getBaseUrl: function() {
      const scripts = document.getElementsByTagName('script');
      for (let i = 0; i < scripts.length; i++) {
        const src = scripts[i].src;
        if (src && src.includes('/widget.js')) {
          try {
            const url = new URL(src);
            return `${url.protocol}//${url.host}`;
          } catch (e) {
            console.error('[Hi Chroney] Failed to parse script URL:', e);
          }
        }
      }
      return window.location.origin;
    }
  };

  // Auto-initialize if data-config attribute exists
  window.addEventListener('DOMContentLoaded', function() {
    const script = document.querySelector('script[data-config]');
    if (script) {
      try {
        const config = JSON.parse(script.getAttribute('data-config'));
        HiChroneyWidget.init(config);
      } catch (e) {
        console.error('[Hi Chroney] Failed to parse widget config:', e);
      }
    }
  });

  // Expose to global scope
  window.HiChroneyWidget = HiChroneyWidget;
})();
