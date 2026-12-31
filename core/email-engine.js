// core/email-engine.js: builds email drafts.
// A draft is { to: [], cc: [], subject, body }. Nothing is sent from here: the page opens the
// draft in the person's own mail app, and shows the same text to copy if no mail app opens.

window.EmailEngine = {
  toMailto({ to, cc, subject, body }) {
    const enc = encodeURIComponent;
    const query = [
      cc.length ? `cc=${enc(cc.join(','))}` : '',
      `subject=${enc(subject)}`,
      `body=${enc(body)}`,
    ].filter(Boolean).join('&');
    return `mailto:${to.map(encodeURI).join(',')}?${query}`;
  },

  // NHLS, EMS IFT and eCCR: the line supervisor signs, then sends the form to the administrator
  supervisorDraft({ userData, itemLabel, adminEmail }) {
    const fullName = [userData.title, userData.name, userData.surname].filter(Boolean).join(' ');
    return {
      to: [userData.supervisorEmail],
      cc: [userData.email].filter(Boolean),
      subject: `New Request - ${itemLabel} Application - ${fullName}`,
      body:
`Dear ${userData.supervisor || 'Supervisor'}

I have applied for ${itemLabel} access. As my line supervisor, I need your final approval before submitting this application.

Please assist with document signatures should you approve my request.

Please email ${adminEmail} with the signed application once completed. I would appreciate being CC'd in this communication loop.

Thank you for your assistance. The document for signature is attached to this email.

Kind regards,
${userData.name} ${userData.surname}`,
    };
  },
};
