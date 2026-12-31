// modules/websites.js: items people apply for on another website. No form here, only the link.

App.register({
  id: 'it',
  title: 'WCG IT Network Access',
  summary: 'Windows login, WCG email and internet',
  icon: 'monitor',
  link: { url: 'https://itsm-itsr.westerncape.gov.za', label: 'Open the WCG IT Service Portal' },
});

App.register({
  id: 'pacs',
  title: 'X-Ray / PACS',
  summary: 'Access VHW’s image viewing and PACS system',
  icon: 'xray',
  link: { url: 'https://forms.office.com/r/G51c5syTNz', label: 'Open the PACS access request form' },
});

App.register({
  id: 'hectis',
  title: 'HECTIS',
  summary: 'Hospital Emergency Care Tracking Information System. Register via the portal.',
  icon: 'board',
  link: { url: 'https://hectis-user-reg.westerncape.gov.za/ords/r/user_reg/a123/31', label: 'Open the HECTIS registration portal' },
});

App.register({
  id: 'spv',
  title: 'Single Patient Viewer',
  summary: 'Access integrated patient records across facilities (requires WCG email)',
  icon: 'records',
  link: {
    url: 'https://departmentofhealthandwellness.jotform.com/form/232204405258044',
    label: 'Open the SPV access request form',
    warning: 'You need a WCG email address first. If you don’t have one, apply for WCG IT Network Access before this.',
  },
});
