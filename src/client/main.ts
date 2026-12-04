declare const bootstrap: {
  ScrollSpy: new (
    element: Element,
    options: { target: string; rootMargin: string },
  ) => unknown;
};

window.addEventListener('DOMContentLoaded', () => {
  // Navbar shrink function
  const navbarShrink = () => {
    const navbarCollapsible = document.body.querySelector('#mainNav');
    if (!navbarCollapsible) {
      return;
    }
    if (window.scrollY === 0) {
      navbarCollapsible.classList.remove('navbar-shrink');
    } else {
      navbarCollapsible.classList.add('navbar-shrink');
    }
  };

  navbarShrink();
  document.addEventListener('scroll', navbarShrink);

  // Activate Bootstrap scrollspy on the main nav element
  const mainNav = document.body.querySelector('#mainNav');
  if (mainNav && typeof bootstrap !== 'undefined') {
    new bootstrap.ScrollSpy(document.body, {
      target: '#mainNav',
      rootMargin: '0px 0px -40%',
    });
  }

  // Collapse responsive navbar when toggler is visible
  const navbarToggler = document.body.querySelector<HTMLButtonElement>('.navbar-toggler');
  const responsiveNavItems = Array.from(
    document.querySelectorAll<HTMLElement>('#navbarResponsive .nav-link'),
  );
  responsiveNavItems.forEach((responsiveNavItem) => {
    responsiveNavItem.addEventListener('click', () => {
      if (navbarToggler && window.getComputedStyle(navbarToggler).display !== 'none') {
        navbarToggler.click();
      }
    });
  });

  // Tabs de vista previa interactiva para cada proyecto
  const previewTabs = document.querySelectorAll<HTMLButtonElement>('[data-preview-target][data-preview-src]');
  previewTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.previewTarget;
      const src = tab.dataset.previewSrc;
      if (!targetId || !src) return;

      const iframe = document.getElementById(targetId) as HTMLIFrameElement | null;
      if (iframe && iframe.getAttribute('src') !== src) {
        iframe.src = src;
      }

      document
        .querySelectorAll<HTMLButtonElement>(`[data-preview-target="${targetId}"]`)
        .forEach((btn) => btn.classList.remove('is-active'));
      tab.classList.add('is-active');
    });
  });

  // Envío asíncrono y validación del formulario de contacto
  const contactForm = document.getElementById('contactForm') as HTMLFormElement | null;
  const submitButton = document.getElementById('submitButton') as HTMLButtonElement | null;
  const successMessage = document.getElementById('submitSuccessMessage');
  const successText = document.getElementById('submitSuccessText');
  const errorMessage = document.getElementById('submitErrorMessage');
  const errorText = document.getElementById('submitErrorText');

  if (!contactForm) return;

  const resetFieldErrors = () => {
    contactForm.querySelectorAll<HTMLElement>('.form-control').forEach((field) => {
      field.classList.remove('is-invalid');
      const feedback = field.parentElement?.querySelector<HTMLElement>('.invalid-feedback');
      if (feedback?.dataset.defaultError) {
        feedback.textContent = feedback.dataset.defaultError;
      }
    });
  };

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    resetFieldErrors();
    successMessage?.classList.add('d-none');
    errorMessage?.classList.add('d-none');

    if (!contactForm.checkValidity()) {
      contactForm.classList.add('was-validated');
      return;
    }
    contactForm.classList.remove('was-validated');

    const originalLabel = submitButton?.textContent ?? '';
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Enviando...';
    }

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: new FormData(contactForm),
      });

      const data = (await response.json().catch(() => ({}))) as {
        message?: string;
        errors?: Record<string, string[]>;
      };

      if (response.status === 422 && data.errors) {
        Object.entries(data.errors).forEach(([fieldName, messages]) => {
          const field = contactForm.querySelector(`[name="${fieldName}"]`);
          if (!field) return;
          field.classList.add('is-invalid');
          const feedback = field.parentElement?.querySelector<HTMLElement>('.invalid-feedback');
          if (feedback && Array.isArray(messages) && messages.length > 0) {
            feedback.textContent = messages[0];
          }
        });
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || 'Error al procesar la solicitud.');
      }

      contactForm.reset();
      if (successText && data.message) {
        successText.textContent = data.message;
      }
      successMessage?.classList.remove('d-none');
    } catch (err) {
      if (errorText) {
        errorText.textContent =
          err instanceof Error && err.message
            ? err.message
            : 'Error de conexión al enviar el formulario.';
      }
      errorMessage?.classList.remove('d-none');
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });
});
