const parcelEvents = require('../events/parcelEvents');

function registerNotificationListener() {
  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
    try {
      const startTimestamp = new Date().toISOString();
      console.log(
        `[${startTimestamp}] [Notification] Started sending booking confirmation for ${trackingId} to ${email} (Destination: ${destinationCity})`
      );

      // Simulate 2-second async email/SMS notification in the background
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const completedTimestamp = new Date().toISOString();
      console.log(
        `[${completedTimestamp}] [Notification] Completed sending confirmation for ${trackingId} to ${email}`
      );
    } catch (err) {
      console.error(
        `[${new Date().toISOString()}] [Notification] Error in listener:`,
        err.message
      );
    }
  });

  parcelEvents.on('error', (err) => {
    console.error(`[${new Date().toISOString()}] [ParcelEvents] Emitter error:`, err.message);
  });
}

module.exports = registerNotificationListener;
