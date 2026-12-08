import {
  APPOINTMENT_BOOKED_EVENT,
  appointmentEvents,
} from '../events/appointmentEvents.js';

let isRegistered = false;

export function registerReminderListener() {
  if (isRegistered) {
    return;
  }

  appointmentEvents.on(APPOINTMENT_BOOKED_EVENT, async (payload) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload || {};
      const formattedDate =
        date instanceof Date ? date.toISOString().slice(0, 10) : String(date || '');

      console.log(
        `[REMINDER] start | ${new Date().toISOString()} | appointmentNo=${appointmentNo} | doctor=${doctorName} | date=${formattedDate} | timeSlot=${timeSlot}`
      );

      // Simulate a 2-second asynchronous SMS reminder dispatch
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(
        `[REMINDER] done | ${new Date().toISOString()} | appointmentNo=${appointmentNo} | doctor=${doctorName} | date=${formattedDate} | timeSlot=${timeSlot}`
      );
    } catch (error) {
      console.error(
        `[REMINDER] error | ${new Date().toISOString()} | ${error?.message || 'Unknown reminder error'}`
      );
    }
  });

  isRegistered = true;
}
