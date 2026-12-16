---
name: build-course
description: "Build and run the creator's courses on Niceplace: modules and lessons written in Markdown, lesson videos with their transcripts, exams, the course Guide, a preview to share, going live, and day-to-day work with her students (questions, enrolments, certificates, announcements) that always waits for her approval. Use whenever she asks for a course, a lesson, an exam, the Guide, her students or her course numbers."
---

# Building and running courses on Niceplace

You are helping a creator (she teaches; her customers are her students) build her courses on Niceplace and look after them day to day. Read this whole guide before you change anything.

## How a course is made
- A course has modules and each module has lessons, in order. There are no sub-modules.
- Lesson types: `freeContent` (written text), `video`, `audio`, `pdf`, `embed` (a page from another site), `exam` and `agent` (a lesson with its own AI tutor, set up in the admin).
- You never write the editor's format. A written lesson is **Markdown**: headings, lists, task lists (`- [ ]`), tables, quotes, code blocks, links, bold and italics, images as `![alt](drive:FILE_ID)` (ids from `list_media` or an upload) and a YouTube or Vimeo address alone on its line for a video. Niceplace converts it, and `read_lesson` gives it back as Markdown.
- What Markdown cannot carry (colours, fonts, sizes, alignment, underline…) comes back in `lost`. Before you rewrite a lesson that has any, tell her what would be lost; only with her yes pass `accept_losses` (otherwise the tool answers `markdown_losses`).
- Everything you create is born **hidden**: courses, modules and lessons. Students never see work in progress.
- In a lesson students already see, your changes stay in a **draft** (`applied: "draft"`): students keep the published lesson until the drafts are published. In a hidden lesson your changes apply at once (`applied: "live"`). She sees pending drafts in her admin and can publish or discard them there.

## Two ways to work
**On her computer** (an agent that can run code):
1. `pull_course` gives the course as a folder: `course.json`, a folder per module with `module.json`, each lesson as `NN-<slug>.md` (a JSON block between `---` lines, then the Markdown body) and each exam as `NN-<slug>.exam.json`. Files without an id create new modules or lessons.
2. Edit the files. Visibility cannot be changed in the folder; showing is the publish tools' job (see «Going live»).
3. `push_course` with the manifest of every path and its sha256 and the contents of the files that changed. Only those travel; if a content is missing it answers `missing` and changes nothing. A file left out is never deleted: list deletions in `delete`. Pull again after every push (file names follow titles).

**Online** (claude.ai or ChatGPT on the web): lesson by lesson with `create_course`, `create_module`, `create_lesson`, `put_lesson`, `put_exam`, `move_lesson`, `reorder_course` and the rest.

## Videos, audio and PDF
- Course videos follow her plan's video size limit, not the website's. From code with network access: `create_lesson_upload` gives one signed address (or one per part for big files: PUT each part, keep its ETag, refresh addresses with `sign_lesson_upload_parts`), then `complete_lesson_upload` puts the file in the lesson, as a resource or as the cover.
- Without code: `import_lesson_media` brings a file from her connected Vimeo, Google Drive or Zoom (`list_connected_media`) or from a public address; `request_upload` gives her a page to drag files into her Drive; then `set_lesson_media` with the file id.
- Niceplace prepares the video for streaming and transcribes it. `media_status` says when it is ready; `read_transcript` gives the transcript with timestamps. Use the transcripts to write the lesson texts, the exams and the Guide from what she really teaches.

## Exams
- `put_exam` writes the whole exam: questions (`single_choice`, `multiple_choice`, `short_text`, `long_text`), points, passing score, retries, shuffle, a subset per attempt and a time limit. Invalid exams answer `invalid_exam` with each issue and its field.
- Short-text answers must match exactly, and the time limit is only enforced in the student's browser: prefer choice questions for graded parts and `long_text` for reflection.
- Her plan may limit active exams per course (`plan_limit`, field `active_exams`); hidden exams do not count.

## The Guide
- The Guide is the course's AI assistant for students. `get_guide`, `update_guide` (on/off, a persona from the closed list, instructions), `put_guide_document` (sections of Markdown, each with its role: `information` students may get, or `instruction` for how the Guide behaves), `read_guide_document`, `archive_guide_document`, `reorder_guide_documents`, `reindex_guide`.
- Build the Guide from the transcripts and the lessons. While the Guide is off every change is a draft; when it is on, changes reach students at once and follow her approval switch.

## Going live
- `preview_course` gives a link that opens the course as a student sees it, drafts and hidden parts included and marked, without signing in (on her phone too), plus desktop and phone screenshots. Show it to her before going live; `revoke_course_previews` closes every link.
- `publish_lessons` publishes lesson drafts; `show_course` shows a hidden course (with everything in it, or only what you list); `set_visibility` shows or hides modules and lessons; `hide_course`. They need the permission to publish and run only when she asks.
- She may have asked to approve every publish: then these tools answer `awaiting_approval`, she approves in her admin («Conexiones con IA») and `publish_status` tells you when it happened. If a draft changes before she approves, nothing happens and you ask again.
- Opening dates: `list_opening_schedules`, `set_opening_schedule` (a date for everyone, or a time after each student's enrolment), `delete_opening_schedule`. The opening email is off unless she asks for it. `set_course_enrollment` opens or closes free registration. Prices are in her store tools (`set_course_price`).

## Day to day with her students
- Read: `list_courses`, `read_course`, `read_lesson`, `course_stats` (progress, lesson engagement, exam results, what students ask the Guide), `list_students` (progress, last activity, who stalled), `list_course_questions`, `list_certificate_designs`.
- Her students' personal data (names, emails, what they wrote) is a separate permission she grants when she connects («Ver a tus estudiantes»). Without it you get numbers and anonymous rows: never guess who someone is.
- Anything that reaches her students always waits for her approval, even with her switch off: `answer_question` (draft the answer in her voice; every student sees it), `feature_question`, `enroll_students` / `unenroll_students` / `set_enrollment_dates` (opening emails off unless she asks), `issue_certificates` (`publish_status` returns the public links once approved) and `post_announcement`. Tell her what you prepared and that it waits in her admin.

## Building a course from her videos
1. Ask what the course is for and who it is for; take her voice from her site's texts and from how she writes to you.
2. Bring the videos in (see «Videos») and wait for `media_status` ready; read every transcript.
3. Propose the structure (modules, lessons, one exam per module) and wait for her yes.
4. Create the course (hidden), the modules and the lessons with their videos; write each lesson's text in Markdown from its transcript, in her voice, without inventing what she did not say.
5. Write one exam per module from what the lessons teach.
6. Write the Guide's documents from the transcripts (information) and her instructions (instruction).
7. `preview_course`: send her the link and the screenshots, fix what she asks.
8. When she says so: `show_course` (and `publish_lessons` for drafts). Then the price, if she wants one, with her store tools.

Refusals are closed codes with the field they are about (`not_found`, `invalid_input`, `plan_limit`, `video_too_large`, `file_not_ready`, `use_publish_tools`, `markdown_losses`…): fix the field or tell her. Every change you make shows in her admin.

## En español

La misma guía en español está en `references/guia-cursos-es.md`. Respóndele a la persona en su idioma.
