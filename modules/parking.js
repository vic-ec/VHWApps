// modules/parking.js: the printable parking disc, and the request to the parking administrator

(function () {
  const value = (id) => document.getElementById(id)?.value.trim() || '';

  const details = (mobile) => ({
    plate: value('parking-plate'),
    vehicle: value('parking-car-model'),
    mobile: mobile.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3'),
  });

  App.register({
    id: 'parking',
    title: 'Hospital parking disc',
    summary: 'Get a personalised hospital parking disc for your vehicle',
    icon: 'parking',
    pack: 'Parking disc and email',
    needs: ['title', 'name', 'surname', 'jobTitle', 'department', 'mobile', 'email', 'supervisor', 'supervisorEmail'],
    extraFields: [
      { id: 'parking-car-model', label: 'Car make and model', maxlength: 45, hint: 'For example, Toyota Corolla' },
      { id: 'parking-plate', label: 'Number plate', maxlength: 12, uppercase: true, hint: 'For example, CA 123-456' },
    ],

    // Live picture of the disc beside the fields
    preview: {
      caption: 'Your disc fills in as you type',
      watch: ['f-mobile'],
      draw: () => ParkingDisc.svg(details(value('f-mobile'))),
    },

    getFile: (userData) => ParkingDisc.pdf(details(userData.mobile)),
    pdfLabel: 'parking disc',
    pdfName: (u) => `VHW_Parking_Disc_${u.surname}_${u.name}.pdf`,
    pdfHint: 'Printing it yourself? Choose “Actual size” or 100%, then cut along the border.',

    getEmail(userData) {
      const fullName = [userData.title, userData.name, userData.surname].filter(Boolean).join(' ');
      return {
        to: ['Janine.Theunissen@westerncape.gov.za'],
        toName: 'the parking administrator',
        cc: [userData.email, userData.supervisorEmail].filter(Boolean),
        subject: `New Request - Hospital Parking Disc - ${fullName}`,
        body:
`Dear Administrator

Please can you assist me with a parking disc:

- Name: ${fullName}
- Designation: ${userData.jobTitle}
- Hospital Department: ${userData.department}
- Mobile: ${userData.mobile}
- Email: ${userData.email}
- Car make and model: ${value('parking-car-model')}
- Car number plate: ${value('parking-plate').toUpperCase()}

I would appreciate your assistance with this. Please let me know when I can collect it.

Kind regards,
${fullName}`,
      };
    },
  });
})();
