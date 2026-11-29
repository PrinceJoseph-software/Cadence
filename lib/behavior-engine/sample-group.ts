/**
 * A short, fictional group chat (Slack-style planning thread) used to demo the Group view.
 * Written for this project; no real people or conversations.
 */
export const SAMPLE_GROUP_CHAT = `[2026-11-24, 09:02:10] Maya: Morning all! Quick check: are we still on track to ship the onboarding redesign on Friday?
[2026-11-24, 09:04:41] Alex: I think so. Design is done, I'm wiring up the last two screens today.
[2026-11-24, 09:06:03] Sam: Backend endpoints are merged 👍 happy to pair if anything is weird
[2026-11-24, 09:07:30] Maya: Amazing, thank you both! Priya, how's QA looking?
[2026-11-24, 09:41:12] Priya: Honestly not great. I got the build an hour ago and the signup flow crashes on Android.
[2026-11-24, 09:42:05] Alex: Crashes where? It worked fine for me yesterday
[2026-11-24, 09:43:30] Priya: On the second step, every time. I already filed it. This is the third time this sprint we've handed QA a broken build on a Monday.
[2026-11-24, 09:44:02] Sam: ugh
[2026-11-24, 09:45:47] Alex: That's not really fair, the Android emulator config changed and nobody told me.
[2026-11-24, 09:46:20] Priya: Nobody told me either, and I'm the one who has to sign off on Friday. I'm frustrated, I keep losing whole days to this.
[2026-11-24, 09:48:55] Jordan: Is Friday even realistic then? Leadership is expecting a demo.
[2026-11-24, 09:49:30] Alex: Whatever. I'll look at it.
[2026-11-24, 09:52:14] Maya: Okay, let's pause for a second. Priya, you're right that losing days to broken builds isn't okay, and that's on the process, not on you.
[2026-11-24, 09:53:01] Maya: Alex, I know the emulator change caught you off guard too. Can we take ten minutes at 10:15 to look at the crash together?
[2026-11-24, 09:54:40] Sam: I can join, I think it might be the new auth token refresh. I'll pull the logs now.
[2026-11-24, 09:58:22] Alex: Yeah, okay. Sorry Priya, I didn't mean to brush it off. 10:15 works.
[2026-11-24, 09:59:10] Priya: Thanks, I appreciate that. 10:15 works for me too.
[2026-11-24, 10:41:36] Sam: Found it! The token refresh fires before the form is mounted. One-line fix, PR is up.
[2026-11-24, 10:43:02] Alex: Nice catch Sam, reviewed and approved. Building a new APK now.
[2026-11-24, 10:44:15] Jordan: So are we still good for Friday?
[2026-11-24, 10:46:50] Priya: If the new build passes the smoke tests this afternoon, yes. I'll post results by 3.
[2026-11-24, 10:47:31] Maya: Perfect. And let's add a "build ready for QA" checklist so this doesn't happen again. I'll draft it.
[2026-11-24, 10:48:09] Alex: Good idea, I'll add the emulator config to it.
[2026-11-24, 15:02:44] Priya: Smoke tests passed on Android and iOS 🎉 we're good for Friday.
[2026-11-24, 15:03:30] Sam: 🙌
[2026-11-24, 15:04:12] Jordan: Great work everyone, I'll let leadership know.
[2026-11-24, 15:05:01] Maya: Thank you all, really proud of how we handled this one.`;
