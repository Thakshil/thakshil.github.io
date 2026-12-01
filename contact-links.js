document.querySelectorAll('.copy-linkedin').forEach((button) => {
  button.addEventListener('click', async () => {
    const url = button.dataset.copyUrl;
    let copied = false;
    try {
      await navigator.clipboard.writeText(url);
      copied = true;
    } catch {
      const input = document.createElement('textarea');
      input.value = url;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.append(input);
      input.select();
      copied = document.execCommand('copy');
      input.remove();
    }
    button.textContent = copied ? 'Copied' : 'Copy failed';
    button.setAttribute('aria-label', copied ? 'LinkedIn URL copied. Paste it into your browser.' : 'Could not copy LinkedIn URL');
    window.setTimeout(() => {
      button.textContent = 'Copy URL';
      button.setAttribute('aria-label', "Copy Eskala Thakshil's LinkedIn URL");
    }, 2400);
  });
});

