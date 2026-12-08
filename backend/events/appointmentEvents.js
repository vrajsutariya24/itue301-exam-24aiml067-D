import { EventEmitter } from 'events';

export const APPOINTMENT_BOOKED_EVENT = 'appointment-booked';

class AppointmentEventEmitter extends EventEmitter {}

export const appointmentEvents = new AppointmentEventEmitter();
