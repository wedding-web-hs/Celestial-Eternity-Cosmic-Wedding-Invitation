import { WEDDING_DATA } from '../data/weddingData.js';

function formatIcsTimestamp(isoString) {
  const d = new Date(isoString);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(str) {
  return String(str).replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');
}

function triggerDownload(filename, content) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadEventIcs(eventObj) {
  const uid = `${eventObj.id}-vance-mercer-2027@celestialeternity.wedding`;
  const nowStamp = formatIcsTimestamp(new Date().toISOString());
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Elena & Lucas Wedding//Celestial Eternity//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${formatIcsTimestamp(eventObj.startIso)}`,
    `DTEND:${formatIcsTimestamp(eventObj.endIso)}`,
    `SUMMARY:${escapeIcsText(`Elena & Lucas Wedding — ${eventObj.title}`)}`,
    `LOCATION:${escapeIcsText(eventObj.location)}`,
    `DESCRIPTION:${escapeIcsText(`${eventObj.description} Attire: ${eventObj.attire}`)}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  triggerDownload(`elena-lucas-${eventObj.id}.ics`, ics);
}

export function downloadFullWeekendIcs() {
  const nowStamp = formatIcsTimestamp(new Date().toISOString());
  const vevents = WEDDING_DATA.events
    .map((ev) =>
      [
        'BEGIN:VEVENT',
        `UID:${ev.id}-vance-mercer-2027@celestialeternity.wedding`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${formatIcsTimestamp(ev.startIso)}`,
        `DTEND:${formatIcsTimestamp(ev.endIso)}`,
        `SUMMARY:${escapeIcsText(`Elena & Lucas — ${ev.title}`)}`,
        `LOCATION:${escapeIcsText(ev.location)}`,
        `DESCRIPTION:${escapeIcsText(`${ev.description} Attire: ${ev.attire}`)}`,
        'END:VEVENT'
      ].join('\r\n')
    )
    .join('\r\n');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Elena & Lucas Wedding//Celestial Eternity//EN',
    'CALSCALE:GREGORIAN',
    vevents,
    'END:VCALENDAR'
  ].join('\r\n');

  triggerDownload('elena-and-lucas-wedding-weekend.ics', ics);
}
