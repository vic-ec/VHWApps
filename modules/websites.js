// modules/websites.js: items people apply for on another website. No form here, only the link.

App.register({
  id: 'it',
  title: 'WCG IT Network Access', short: 'WCG IT', means: 'Western Cape Government',
  summary: 'Microsoft 365 login and WCG email',
  icon: 'monitor',
  link: {
    url: 'https://itsm-itsr.westerncape.gov.za',
    label: 'Open the WCG IT Service Portal',
    warning: 'First time users can register with personal email addresses. Please note you require an active WCG email to apply for SPV access.',
  },
});

App.register({
  id: 'pacs',
  title: 'X-Ray / PACS', short: 'PACS',
  summary: 'View imaging on VHW’s PACS system',
  icon: 'skeleton',
  link: { url: 'https://forms.office.com/r/G51c5syTNz', label: 'Open the PACS access request form' },
});

App.register({
  id: 'hectis',
  title: 'HECTIS',
  summary: 'Hospital Emergency Care Tracking Information System',
  icon: 'board',
  link: {
    url: 'https://hectis-user-reg.westerncape.gov.za/ords/r/user_reg/a123/31',
    label: 'Open the HECTIS registration portal',
    guide: {
      url: 'https://westerncape-my.sharepoint.com/:b:/r/personal/paul_xafis_westerncape_gov_za/_layouts/15/onedrive.aspx?id=%2Fpersonal%2Fpaul%5Fxafis%5Fwesterncape%5Fgov%5Fza%2FDocuments%2FThe%20Vic%20Microsoft%20Sway%20Project%2FAdmin%20Essentials%2FHECTIS%2FHECTIS%20User%20Registration%20Guide%20V1%2E5%2Epdf&parent=%2Fpersonal%2Fpaul%5Fxafis%5Fwesterncape%5Fgov%5Fza%2FDocuments%2FThe%20Vic%20Microsoft%20Sway%20Project%2FAdmin%20Essentials%2FHECTIS&share=cQqYIxpGTfpCT4UwRgYchbOVEgUDHV2FhwmcGz4uqLTI%5FZYQxQ',
      label: 'Read the HECTIS How To Guide (PDF)',
    },
  },
});

App.register({
  id: 'spv',
  title: 'Single Patient Viewer', short: 'Patient Viewer',
  summary: 'Access integrated patient records across facilities',
  icon: 'records',
  link: {
    url: 'https://departmentofhealthandwellness.jotform.com/form/232204405258044',
    label: 'Open the SPV access request form',
    warning: 'You need a WCG email address first. If you don’t have one, apply for WCG IT Network Access before this.',
  },
});

App.register({
  id: 'cares',
  title: 'CAReS', means: 'Clinical Appointment and Referral electronic Service',
  summary: 'Make referrals easily across facilities',
  icon: 'referral',
  link: { url: 'https://cares.westerncape.gov.za', label: 'Open the CAReS website' },
});
