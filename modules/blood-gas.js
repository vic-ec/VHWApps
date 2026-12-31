// modules/blood-gas.js: logon request for the EC blood gas machine

(function () {
  const password = () => document.getElementById('bg-password')?.value.trim() || '';
  const INTRO = 'Please can you assist with creating my profile for the EC blood gas machine:';

  function generatePDF(userData) {
    const doc = PDFEngine.newDoc();
    const M = 20, W = 210, UW = W - M * 2;
    const LABEL_W = 60, ROW_H = 10, HEAD_H = 8;
    const today = new Date().toLocaleDateString('en-GB');
    const fullName = `${userData.name} ${userData.surname}`;
    let y = 13;

    doc.addImage(window.LOGO_WCG, 'PNG', M, y, 50, 15);
    y += 27;
    doc.setFontSize(15).setFont('helvetica', 'bold').text('EC blood gas machine: profile request', M, y);
    y += 8;
    doc.setFontSize(10).setFont('helvetica', 'normal').text(INTRO, M, y);
    y += 8;

    const heading = (text) => {
      doc.setFillColor(0, 83, 141).rect(M, y, UW, HEAD_H, 'F');
      doc.setTextColor(255, 255, 255).setFontSize(10).setFont('helvetica', 'bold').text(text, M + 3, y + 5.5);
      doc.setTextColor(0, 0, 0);
      y += HEAD_H;
    };
    const row = (label, text) => {
      doc.setFontSize(11).setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(text, UW - LABEL_W - 6);
      const h = ROW_H + (lines.length - 1) * 5;
      doc.setDrawColor(160, 160, 160).setLineWidth(0.3).rect(M, y, UW, h, 'D');
      doc.line(M + LABEL_W, y, M + LABEL_W, y + h);
      doc.text(label, M + 3, y + 6.5);
      doc.text(lines, M + LABEL_W + 3, y + 6.5);
      y += h;
    };

    heading('Requested by');
    row('Name', fullName);
    row('Date', today);
    y += 5;
    heading('1. Barcode / BC logon (default)');
    row('Password', password());
    y += 5;
    heading('2. Extended logon');
    row('Username', fullName);
    row('Password', password());
    return doc;
  }

  App.register({
    id: 'bloodgas',
    title: 'Blood gas machine',
    summary: 'Your logon for the EC analyser',
    icon: 'drop',
    pack: 'Email',
    needs: ['name', 'surname'],
    extraFields: [
      {
        id: 'bg-password', label: 'Password for the blood gas machine', autocomplete: 'off', wide: true,
        hint: 'Make up a new one. It goes to three consultants in an ordinary email, so never use a password you have anywhere else.',
      },
    ],
    generatePDF,
    pdfLabel: 'copy of this request',
    pdfName: (u) => `Blood_Gas_Profile_Request_${u.surname}_${u.name}.pdf`,
    pdfIsCopy: true,      // for the person's own records: the email needs no attachment
    video: {
      url: 'https://1drv.ms/v/c/32d264b7daebcc2a/IQCmIsL3_Y4OT584mtgSVg5OAYLv2KSZrXpF6SRZyI1bsqU?e=l5u0T0',
      label: 'Watch how to take the perfect blood gas sample',
    },

    getEmail(userData) {
      const fullName = `${userData.name} ${userData.surname}`;
      return {
        to: ['philip.cloete@westerncape.gov.za', 'sebastian.dehaan@westerncape.gov.za', 'paul.xafis@westerncape.gov.za'],
        toName: 'the blood gas coordinators',
        cc: [userData.email].filter(Boolean),
        subject: `New Request - Blood Gas Machine Profile - ${[userData.title, fullName].filter(Boolean).join(' ')}`,
        body:
`Dear colleagues

${INTRO}

1. Barcode / BC logon (default): password = ${password()}
2. Extended logon: username = ${fullName}, password = ${password()}

I appreciate your assistance with this and look forward to working with you soon.

Kind regards,
${fullName}`,
      };
    },
  });
})();
