# Scheduling

## Responsibility

Decides the class catalog and the timetable of the studio: which Class Types exist, and when, where and by whom each Session is held, until it is held or stopped.

## Ubiquitous Language

| Term | The user's wording | Meaning |
|---|---|---|
| Class Type | 课程（目录里的一项） | An entry of the class catalog kept by the store manager: name, Duration, default Capacity and Credit Cost. Changing it never changes a Session already scheduled. |
| Session | 课次、一节课、排出来的课 | One occurrence of a Class Type on a date and time, in a Room, with a Coach. At scheduling it copies Duration, Capacity and Credit Cost from its Class Type; the manager may adjust the Capacity to the Room. The Session's own figures count from then on. |
| Room | 教室 | Where a Session is held. One Room holds at most one Session at a time. |
| Coach | 教练 | Who teaches a Session. |
| Duration | 时长 | How long a Session lasts. |
| Capacity | 容量 | The most members that may book a Session. Set here when the Session is scheduled; any later change is made in [Booking](../booking/context.md). |
| Credit Cost | 每节消耗的次数 | The Credits one Booking of the Session costs. |
| Session Stop | 停课 | The store manager stopping a Session, only before it starts, e.g. when the Coach is on leave. |

## Events

- Class Type Defined
- Class Type Changed
- Session Scheduled
- Session Stopped

## Open Questions

- Does "one Room, one Session at a time" mean overlapping time ranges or only the same start time, and is a gap needed between Sessions?
- May one Coach be scheduled for two Sessions at the same time?
- What happens when the time or Coach of a Session that already has Bookings is changed?
