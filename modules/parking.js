// modules/parking.js: the printable parking disc. Staff print it themselves, so there is no email.

(function () {
  const value = (id) => document.getElementById(id)?.value.trim() || '';

  const details = (mobile) => ({
    plate: value('parking-plate'),
    vehicle: value('parking-car-model'),
    mobile: mobile.replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3'),
  });

  App.register({
    id: 'parking',
    title: 'Hospital parking disc', short: 'Parking disc',
    summary: 'Get a personalised parking disc for your vehicle',
    icon: 'parking',
    pack: 'Parking disc',
    needs: ['name', 'surname', 'mobile'],
    extraFields: [
      { id: 'parking-car-model', label: 'Car make and model', maxlength: 45, placeholder: 'For example, Toyota Corolla' },
      { id: 'parking-plate', label: 'Number plate', maxlength: 12, uppercase: true, placeholder: 'For example, CA 123-456' },
    ],

    // Live picture of the disc beside the fields
    preview: {
      caption: 'Preview',
      watch: ['f-mobile'],
      draw: () => ParkingDisc.svg(details(value('f-mobile'))),
    },

    getFile: (userData) => ParkingDisc.pdf(details(userData.mobile)),
    pdfLabel: 'parking disc',
    pdfName: (u) => `VHW_Parking_Disc_${u.surname}_${u.name}.pdf`,
    pdfHint: 'Print it at “Actual size” or 100%, then cut along the border. When parking on hospital premises, ensure the disc is visible at all times on your dashboard.',
  });
})();
