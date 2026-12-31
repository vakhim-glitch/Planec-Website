import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_SLIDES, getHeroCtaStyle, getMobileHeroImageStyle } from './heroSlides.js';

test('HERO_SLIDES defines all 5 uploaded banners with valid CTA button coordinates and mobile full-bleed framing', () => {
  assert.equal(HERO_SLIDES.length, 5);
  for (const slide of HERO_SLIDES) {
    assert.ok(slide.id && slide.title && slide.ctaLabel && slide.ctaPath && slide.image);
    const { left, top, width, height, fontCqw } = slide.ctaBox;
    assert.ok(left > 0 && left < 40, `${slide.id} left out of bounds`);
    assert.ok(top > 50 && top < 90, `${slide.id} top out of bounds`);
    assert.ok(width > 8 && width < 25, `${slide.id} width out of bounds`);
    assert.ok(height > 8 && height < 22, `${slide.id} height out of bounds`);
    assert.ok(left + width < 100 && top + height < 100, `${slide.id} exceeds banner bounds`);
    assert.ok(fontCqw > 0.8 && fontCqw < 2.0, `${slide.id} fontCqw out of bounds`);
    assert.ok(slide.mobileFraming?.objectPosition, `${slide.id} missing mobileFraming`);
    const mobileStyle = getMobileHeroImageStyle(slide.mobileFraming);
    assert.equal(mobileStyle.objectPosition, slide.mobileFraming.objectPosition);
  }
});

test('getHeroCtaStyle and getMobileHeroImageStyle compute valid inline styles', () => {
  assert.equal(HERO_SLIDES[1].image, '/assets/aistudio/image_6ca4de5a.png');
  const style = getHeroCtaStyle(HERO_SLIDES[1].ctaBox);
  assert.equal(style.left, '4%');
  assert.equal(style.top, '63.7%');
  assert.equal(style.width, '13.4%');
  assert.equal(style.height, '13.7%');
  assert.equal(style['--hero-cta-font'], '1.18cqw');

  const cablingMobile = getMobileHeroImageStyle(HERO_SLIDES[1].mobileFraming);
  assert.equal(cablingMobile.objectPosition, '96% 50%');
  assert.equal(cablingMobile.transform, undefined);

  const fireMobile = getMobileHeroImageStyle(HERO_SLIDES[3].mobileFraming);
  assert.equal(fireMobile.objectPosition, '81.5% 50%');
  assert.equal(fireMobile.transform, undefined);
});
