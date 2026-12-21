import { config, collection, singleton, fields } from '@keystatic/core';

// Panel admin di /keystatic. Lihat docs/04-cara-edit-konten.md.
// Lokal: menyimpan langsung ke file. Online: menyimpan ke GitHub bila PUBLIC_KEYSTATIC_REPO diisi ("owner/nama-repo").
const repo = import.meta.env.PUBLIC_KEYSTATIC_REPO as string | undefined;

const visibility = fields.select({
  label: 'Visibility',
  description: 'Public tampil di website. Hidden disimpan tapi tidak ditampilkan. Data rahasia JANGAN ditulis di sini.',
  options: [
    { label: 'Public', value: 'public' },
    { label: 'Hidden', value: 'hidden' },
  ],
  defaultValue: 'public',
});

const tools = fields.array(fields.text({ label: 'Tool' }), { label: 'Tools', itemLabel: (p) => p.value });
const tags = fields.array(fields.text({ label: 'Tag' }), { label: 'Tags', itemLabel: (p) => p.value });

const cover = (dir: string) =>
  fields.image({
    label: 'Cover image',
    description: 'Opsional. Tanpa gambar, kartu memakai sampul tipografi. Jangan unggah screenshot internal BRI.',
    directory: `public/images/${dir}`,
    publicPath: `/images/${dir}/`,
  });

export default config({
  storage: repo
    ? { kind: 'github', repo: repo as `${string}/${string}` }
    : { kind: 'local' },
  ui: {
    brand: { name: 'Hanif Workspace' },
    navigation: {
      Profile: ['profile', 'fpv'],
      Career: ['experience', 'organizations'],
      Work: ['projects', 'designWorks', 'exercises', 'artworks'],
      Record: ['recognitions', 'certifications'],
    },
  },
  singletons: {
    fpv: singleton({
      label: 'iFlyQuad (FPV page)',
      path: 'src/content/fpv/fpv',
      format: { data: 'yaml' },
      schema: {
        callsign: fields.text({ label: 'Callsign' }),
        headline: fields.text({ label: 'Headline in the HUD' }),
        intro: fields.text({ label: 'Intro', multiline: true }),
        certification: fields.object(
          {
            title: fields.text({ label: 'Title' }),
            issuer: fields.text({ label: 'Issuer' }),
            issued: fields.date({ label: 'Issued' }),
            validUntil: fields.date({ label: 'Valid until' }),
            note: fields.text({ label: 'Note' }),
          },
          { label: 'Pilot licence', description: 'Nomor sertifikat dan ID pribadi JANGAN ditulis di sini.' },
        ),
        results: fields.array(
          fields.object({
            event: fields.text({ label: 'Event' }),
            date: fields.date({ label: 'Date (as reported)' }),
            placings: fields.array(fields.text({ label: 'Placing' }), {
              label: 'Placings',
              description: 'Contoh: 1st, Freestyle. Kosongkan bila tidak ikut lomba.',
              itemLabel: (p) => p.value,
            }),
            note: fields.text({ label: 'Note', multiline: true }),
            sources: fields.array(
              fields.object({ outlet: fields.text({ label: 'Outlet' }), href: fields.url({ label: 'Article URL' }) }),
              { label: 'News sources', itemLabel: (p) => p.fields.outlet.value },
            ),
          }),
          { label: 'Competition results', itemLabel: (p) => p.fields.event.value },
        ),
        spotlights: fields.array(
          fields.object({
            title: fields.text({ label: 'Video or article' }),
            date: fields.date({ label: 'Date' }),
            what: fields.text({ label: 'What happened', multiline: true }),
            href: fields.url({ label: 'URL' }),
          }),
          { label: 'Spotlights', itemLabel: (p) => p.fields.title.value },
        ),
        judging: fields.array(
          fields.object({
            role: fields.text({ label: 'Role' }),
            event: fields.text({ label: 'Event' }),
            year: fields.integer({ label: 'Year' }),
            what: fields.text({ label: 'What I did', multiline: true }),
          }),
          { label: 'Judging', itemLabel: (p) => `${p.fields.role.value}, ${p.fields.event.value}` },
        ),
        shoots: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            client: fields.text({ label: 'Client (optional)' }),
            date: fields.date({ label: 'Date' }),
            venue: fields.text({ label: 'Venue' }),
            rig: fields.text({ label: 'Drone and camera' }),
            youtubeId: fields.text({
              label: 'YouTube video ID',
              description: '11 karakter setelah watch?v= atau youtu.be/, misalnya uCZm5uvX4UM.',
            }),
          }),
          { label: 'Commercial shoots', itemLabel: (p) => p.fields.title.value },
        ),
        gear: fields.array(
          fields.object({
            name: fields.text({ label: 'Drone' }),
            useCase: fields.text({ label: 'Used for', multiline: true }),
            camera: fields.text({ label: 'Camera' }),
            output: fields.text({ label: 'Recording formats' }),
          }),
          { label: 'Gear', itemLabel: (p) => p.fields.name.value },
        ),
        sponsors: fields.array(
          fields.object({
            name: fields.text({ label: 'Brand' }),
            what: fields.text({ label: 'What they make' }),
            start: fields.date({ label: 'Start' }),
            end: fields.date({ label: 'End', description: 'Kosongkan bila masih berjalan.' }),
          }),
          { label: 'Sponsors', itemLabel: (p) => p.fields.name.value },
        ),
      },
    }),
    profile: singleton({
      label: 'Profile',
      path: 'src/content/profile/profile',
      format: { data: 'yaml' },
      schema: {
        name: fields.text({ label: 'Display name' }),
        fullName: fields.text({ label: 'Full name' }),
        role: fields.text({ label: 'Job title' }),
        unit: fields.text({ label: 'Unit' }),
        company: fields.text({ label: 'Company' }),
        city: fields.text({ label: 'City' }),
        headline: fields.text({ label: 'Hero sentence', multiline: true }),
        lede: fields.text({ label: 'Short intro under the hero', multiline: true }),
        about: fields.array(fields.text({ label: 'Paragraph', multiline: true }), { label: 'About paragraphs' }),
        openTo: fields.text({ label: 'Status line in the sidebar' }),
        languages: fields.text({ label: 'Languages' }),
        links: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            href: fields.url({ label: 'URL' }),
            note: fields.text({ label: 'Handle' }),
          }),
          { label: 'Public links', itemLabel: (p) => p.fields.label.value },
        ),
        skills: fields.array(
          fields.object({
            group: fields.text({ label: 'Group' }),
            items: fields.array(fields.text({ label: 'Skill' }), { label: 'Skills', itemLabel: (p) => p.value }),
          }),
          { label: 'Skill groups', itemLabel: (p) => p.fields.group.value },
        ),
        designOutput: fields.array(
          fields.object({
            n: fields.text({ label: 'Number as shown', description: 'For example 80+. Only real, countable output.' }),
            what: fields.text({ label: 'What it counts' }),
          }),
          { label: 'Design output numbers (Overview)', itemLabel: (p) => `${p.fields.n.value} ${p.fields.what.value}` },
        ),
      },
    }),
  },
  collections: {
    experience: collection({
      label: 'Experience and education',
      slugField: 'title',
      path: 'src/content/experience/*',
      format: { data: 'yaml' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        org: fields.text({ label: 'Organization' }),
        orgNote: fields.text({ label: 'Note under the role', multiline: true }),
        kind: fields.select({
          label: 'Kind',
          options: [
            { label: 'Job', value: 'job' },
            { label: 'Education', value: 'education' },
          ],
          defaultValue: 'job',
        }),
        lane: fields.select({
          label: 'Career track lane',
          options: [
            { label: 'Study', value: 'study' },
            { label: 'Design', value: 'design' },
            { label: 'PMO', value: 'pmo' },
          ],
          defaultValue: 'pmo',
        }),
        employment: fields.text({ label: 'Employment type', description: 'For example Contract or Internship' }),
        railLabel: fields.text({ label: 'Short label on the career track' }),
        railOrg: fields.text({ label: 'Short organization on the career track' }),
        start: fields.date({ label: 'Start', validation: { isRequired: true } }),
        end: fields.date({ label: 'End', description: 'Kosongkan bila masih berjalan' }),
        bullets: fields.array(fields.text({ label: 'Bullet', multiline: true }), { label: 'Highlights' }),
        visibility,
      },
    }),
    organizations: collection({
      label: 'Organizations',
      slugField: 'title',
      path: 'src/content/organizations/*',
      format: { data: 'yaml' },
      schema: {
        title: fields.slug({ name: { label: 'Role' } }),
        org: fields.text({ label: 'Organization' }),
        start: fields.date({ label: 'Start', validation: { isRequired: true } }),
        end: fields.date({ label: 'End' }),
        visibility,
      },
    }),
    projects: collection({
      label: 'Projects',
      slugField: 'title',
      path: 'src/content/projects/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        subtitle: fields.text({ label: 'Subtitle' }),
        role: fields.text({ label: 'Role' }),
        client: fields.text({ label: 'Client' }),
        team: fields.text({ label: 'Team' }),
        year: fields.integer({ label: 'Year', validation: { isRequired: true } }),
        objective: fields.text({ label: 'Objective', multiline: true }),
        tools,
        tags,
        award: fields.text({ label: 'Award, if any' }),
        featured: fields.checkbox({ label: 'Featured on Overview', defaultValue: false }),
        order: fields.integer({ label: 'Sort order', defaultValue: 10 }),
        cover: cover('projects'),
        visibility,
        content: fields.mdx({ label: 'Case study' }),
      },
    }),
    designWorks: collection({
      label: 'Design works',
      slugField: 'title',
      path: 'src/content/design-works/*',
      format: { data: 'yaml' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        client: fields.text({ label: 'Client' }),
        role: fields.text({ label: 'Role' }),
        date: fields.date({ label: 'Date' }),
        year: fields.integer({ label: 'Year, if no exact date' }),
        objective: fields.text({ label: 'Objective', multiline: true }),
        tools,
        tags,
        link: fields.url({ label: 'Link (Behance, Figma, live site)' }),
        cover: cover('design-works'),
        visibility,
      },
    }),
    exercises: collection({
      label: 'Design projects and exercises',
      slugField: 'title',
      path: 'src/content/exercises/*',
      format: { data: 'yaml' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        client: fields.text({ label: 'Client or context' }),
        role: fields.text({ label: 'Role' }),
        team: fields.text({ label: 'Team' }),
        start: fields.date({ label: 'Start' }),
        end: fields.date({ label: 'End' }),
        objective: fields.text({ label: 'Objective', multiline: true }),
        result: fields.text({ label: 'Result, if any' }),
        tools,
        tags,
        link: fields.url({ label: 'Link' }),
        cover: cover('exercises'),
        gallery: fields.array(cover('exercises'), { label: 'Case study images' }),
        visibility,
      },
    }),
    artworks: collection({
      label: 'Artworks',
      slugField: 'title',
      path: 'src/content/artworks/*',
      format: { data: 'yaml' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        date: fields.date({ label: 'Created' }),
        tools,
        note: fields.text({ label: 'Short note' }),
        cover: cover('artworks'),
        steps: fields.array(cover('artworks'), { label: 'Process steps, first sketch to final' }),
        visibility,
      },
    }),
    recognitions: collection({
      label: 'Recognitions',
      slugField: 'title',
      path: 'src/content/recognitions/*',
      format: { data: 'yaml' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        event: fields.text({ label: 'Event' }),
        date: fields.date({ label: 'Date' }),
        dateLabel: fields.text({ label: 'Date as shown', description: 'For example Dec 2026 or 2019' }),
        railShort: fields.text({ label: 'Short mark on the career track', description: 'Optional, one word. Empty means no mark.' }),
        detail: fields.text({ label: 'Detail', multiline: true }),
        proof: fields.url({ label: 'Proof link' }),
        visibility,
      },
    }),
    certifications: collection({
      label: 'Certifications',
      slugField: 'title',
      path: 'src/content/certifications/*',
      format: { data: 'yaml' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        issuer: fields.text({ label: 'Issuer' }),
        issued: fields.date({ label: 'Issued' }),
        expires: fields.date({ label: 'Expires' }),
        credentialId: fields.text({ label: 'Credential ID' }),
        visibility,
      },
    }),
  },
});
