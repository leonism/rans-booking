/**
 * Default email sign-off and rich footer used in booking notification templates.
 * Backend-rendered emails (Google Apps Script) and local template defaults
 * should keep this closing consistent.
 */

export const ORG_WEBSITE_URL = 'https://rumahanaksurga.com';

export const ORG_SOCIAL_LINKS = [
  { name: 'Instagram', url: 'https://www.instagram.com/rumahanaksurga' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@rumahanaksurga' },
  { name: 'YouTube', url: 'https://www.youtube.com/@RumahAnakSurga' },
  { name: 'Facebook', url: 'https://www.facebook.com/rumahanaksurga/?locale=id_ID' }
] as const;

export function buildEmailFooterHtml(signOff: string): string {
  const socialLinks = ORG_SOCIAL_LINKS
    .map(
      (link) =>
        `<a href="${link.url}" target="_blank" rel="noreferrer" title="${link.name}" style="display:inline-block;margin:0 6px;color:#C2185B;text-decoration:none;font-weight:600;">${link.name}</a>`
    )
    .join('<span style="color:#cbd5e1;">•</span>');

  return `
    <hr style="border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;" />
    <div style="font-size:13px;line-height:1.7;color:#334155;">
      <p style="margin:0 0 10px;white-space:pre-line;">${signOff}</p>
      <p style="margin:0 0 12px;color:#64748b;">
        Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
      </p>
      <p style="margin:0 0 14px;">
        <a href="${ORG_WEBSITE_URL}" target="_blank" rel="noreferrer" title="Kunjungi Website Resmi" style="display:inline-block;background:#D81B60;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;">Kunjungi Website Resmi</a>
      </p>
      <p style="margin:0 0 8px;font-size:12px;color:#64748b;">Ikuti media sosial kami:</p>
      <p style="margin:0;font-size:12px;line-height:1.8;">${socialLinks}</p>
      <p style="margin:14px 0 0;font-size:12px;color:#94a3b8;">
        {{orgName}}<br/>
        {{orgAddress}}<br/>
        WhatsApp: {{orgPhone}}
      </p>
    </div>
  `.trim();
}

export const EMAIL_SIGNATURE = buildEmailFooterHtml(`Salam hangat & penuh cinta,
Pengasuh & Pengurus Rumah Anak Surga Semarang`);

export const EMAIL_SIGNATURE_APPROVAL = buildEmailFooterHtml(`Salam hormat,
Pengurus Yayasan Rumah Anak Surga Semarang`);

export const EMAIL_SIGNATURE_REJECTION = buildEmailFooterHtml(`Salam hormat,
Pengurus Yayasan Rumah Anak Surga Semarang`);

export const EMAIL_SIGNATURE_THANK_YOU = buildEmailFooterHtml(`Dengan penuh rasa syukur,
Keluarga Besar & Adik-Adik Rumah Anak Surga Semarang`);
