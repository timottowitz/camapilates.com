const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');

function read(relativePath) {
  const filePath = path.join(dist, relativePath);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing generated SEO file: dist/${relativePath}`);
  }
  return fs.readFileSync(filePath, 'utf8');
}

function requireText(content, expected, file) {
  if (!content.includes(expected)) {
    throw new Error(`dist/${file} is missing: ${expected}`);
  }
}

function rejectText(content, unexpected, file) {
  if (content.includes(unexpected)) {
    throw new Error(`dist/${file} still contains: ${unexpected}`);
  }
}

function requireCanonical(content, href, file) {
  if (!content.includes(`href="${href}"`) || !content.includes('rel="canonical"')) {
    throw new Error(`dist/${file} is missing canonical: ${href}`);
  }
}

const home = read('index.html');
requireText(
  home,
  '<title>Cama de Pilates (Reformer) en México — Guías, Precios y Venta | Edelweiss Pilates</title>',
  'index.html',
);
requireCanonical(home, 'https://camadepilates.com/', 'index.html');
requireText(home, '<h1', 'index.html');
requireText(home, 'href="/shop/category/reformers"', 'index.html');

const { offerOwnCourses } = JSON.parse(
  fs.readFileSync(path.join(root, 'src', 'content', 'certification', 'courseOffer.json'), 'utf8'),
);
const certification = read('certificacion-pilates/monterrey.html');
requireText(
  certification,
  offerOwnCourses
    ? '<title>Certificación Pilates Monterrey [Fechas 2026] | Edelweiss Pilates</title>'
    : '<title>Certificación Pilates Monterrey [2026: Escuelas y Avales] | Edelweiss Pilates</title>',
  'certificacion-pilates/monterrey.html',
);
if (!offerOwnCourses) {
  for (const file of ['certificacion-pilates.html', 'certificacion-pilates/monterrey.html', 'certificacion-pilates/queretaro.html']) {
    const html = read(file);
    for (const courseText of ['$25,000', '$400 MXN', 'Cohorte', '/certificacion-pilates/webinar']) {
      rejectText(html, courseText, file);
    }
  }
}
requireCanonical(
  certification,
  'https://camadepilates.com/certificacion-pilates/monterrey',
  'certificacion-pilates/monterrey.html',
);
requireText(certification, 'Certificación de Pilates Reformer en Monterrey', 'certificacion-pilates/monterrey.html');
requireText(certification, 'href="/estudios-de-pilates/monterrey"', 'certificacion-pilates/monterrey.html');
requireText(certification, 'href="/reformer-para-estudio"', 'certificacion-pilates/monterrey.html');
rejectText(certification, 'Keywords:', 'certificacion-pilates/monterrey.html');

const onlineCourse = JSON.parse(fs.readFileSync(path.join(root, 'src', 'content', 'online-course.json'), 'utf8'));
const onlineCoursePage = read('curso-pilates-online.html');
requireCanonical(onlineCoursePage, `https://camadepilates.com${onlineCourse.path}`, 'curso-pilates-online.html');
requireText(onlineCoursePage, `$${onlineCourse.price} ${onlineCourse.currency}`, 'curso-pilates-online.html');
requireText(onlineCoursePage, onlineCourse.checkoutUrl, 'curso-pilates-online.html');
requireText(onlineCoursePage, '"@type":"Course"', 'curso-pilates-online.html');

const monterreyDirectory = read('estudios-de-pilates/monterrey.html');
requireText(
  monterreyDirectory,
  '<title>Clases y Estudios de Pilates en Monterrey | Edelweiss Pilates</title>',
  'estudios-de-pilates/monterrey.html',
);
requireCanonical(
  monterreyDirectory,
  'https://camadepilates.com/estudios-de-pilates/monterrey',
  'estudios-de-pilates/monterrey.html',
);
requireText(monterreyDirectory, 'Clases y estudios de Pilates en Monterrey', 'estudios-de-pilates/monterrey.html');
requireText(
  monterreyDirectory,
  'href="/certificacion-pilates/monterrey"',
  'estudios-de-pilates/monterrey.html',
);
requireText(
  monterreyDirectory,
  'href="/estudios-de-pilates/monterrey/atoms-studio-pilates-barre-yoga"',
  'estudios-de-pilates/monterrey.html',
);
requireText(monterreyDirectory, '"itemListElement":[{', 'estudios-de-pilates/monterrey.html');
rejectText(
  monterreyDirectory,
  'Consulta el directorio para comparar perfiles',
  'estudios-de-pilates/monterrey.html',
);

const studioEquipment = read('reformer-para-estudio.html');
requireCanonical(
  studioEquipment,
  'https://camadepilates.com/reformer-para-estudio',
  'reformer-para-estudio.html',
);
requireText(studioEquipment, 'href="/shop/category/reformers"', 'reformer-para-estudio.html');

const redirects = read('_redirects');
for (const redirect of [
  '/products/ /shop 301',
  '/reformers/nuevas/ /shop/category/reformers 301',
  '/blog/precio-cama-de-pilates/ /cama-de-pilates/precio 301',
  '/blog/precio-cama-de-pilates-2025/ /cama-de-pilates/precio 301',
]) {
  requireText(redirects, redirect, '_redirects');
}

for (const obsolete of [
  'products.html',
  'reformers/nuevas.html',
  'blog/precio-cama-de-pilates.html',
  'blog/precio-cama-de-pilates-2025.html',
]) {
  if (fs.existsSync(path.join(dist, obsolete))) {
    throw new Error(`Obsolete generated page remains: dist/${obsolete}`);
  }
}

console.log('SEO output verification passed.');
