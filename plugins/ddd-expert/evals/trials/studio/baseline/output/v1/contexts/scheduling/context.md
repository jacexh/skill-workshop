# Scheduling

## Responsibility

Decides the course catalog and the timetable of the studio: which Class Session of which Course takes place when, in which Room, with which Instructor, and whether it is cancelled. Its part starts when the store manager adds a Course and ends when a Class Session is scheduled or cancelled.

## Ubiquitous Language

| Term | The user's wording | Meaning |
|---|---|---|
| Course | 课程（目录） | An entry of the course catalog: name, duration, default Capacity, and default Credit Cost. It only supplies defaults when a Class Session is scheduled; a later change to it does not affect Class Sessions already scheduled |
| Class Session | 一节课 / 排课 | One Course on a date and time, in a Room, with an Instructor. Its own Capacity and Credit Cost are the ones that count |
| Capacity | 容量 | The most Bookings a Class Session takes. Copied from the Course when scheduled; the store manager may change it per Room |
| Credit Cost | 每次消耗的次数 | The credits one Booking of a Class Session takes. Copied from the Course when scheduled and fixed on the Class Session from then on |
| Room | 教室 | Holds at most one Class Session at the same time |
| Instructor | 教练 | The person who teaches a Class Session |
| Session Cancellation | 停课 | The store manager cancels a Class Session, for example when the Instructor is on leave |

## Events

- Course Added
- Course Changed
- Class Session Scheduled
- Class Session Cancelled

## Open Questions

- May an Instructor teach two Class Sessions at the same time?
- May a Class Session that has Bookings change its time, Room, or Instructor?
- May the Capacity of a Class Session be lowered below the number already booked?
