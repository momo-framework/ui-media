<div align="center">
  <img src="https://raw.githubusercontent.com/momo-framework/design-assets/main/png/logo/momo-logo-256.png" height="144px" alt="Momo">
  <h1>
    @momo-framework/media
  </h1>
</div>

<div align="center">

  <a href="https://github.com/momo-framework/ui-media/actions/workflows/ci.yml">
    <img src="https://github.com/momo-framework/ui-media/actions/workflows/ci.yml/badge.svg" alt="CI/CD"/>
  </a>
  <img src="https://img.shields.io/badge/Vue-3.5-42B883?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3.5"/>
  <img src="https://img.shields.io/badge/License-AGPL--3.0-lightgrey?style=flat-square" alt="License"/>

</div>

<div align="center">
  <b>Momo UI-ի ֆայլեր, momo-media-ի բրաուզերային կողմը՝ պատկերի խմբագիր (կտրում, մասշտաբ, պտույտ, հայելային շրջում) և պատկերի դաշտ, որը վերցնում է ֆայլը, բացում է խմբագիրը և վերադարձնում կտրված ֆայլը։</b>
</div>

<div align="center">
  <a href="README.md">🇬🇧 English</a> · <a href="README.ru.md">🇷🇺 Русский</a> · 🇦🇲 Հայերեն
</div>

---

Փաթեթը կիտից առանձին է՝ առանց պատկերների վերբեռնման հավելվածը այն չի բեռնում։

## Տեղադրում

```bash
pnpm add @momo-framework/media
```

Փաթեթին պետք են `@momo-framework/ui` և Vue 3.5։ Nuxt-ում դրա մոդուլը դրվում է `@momo-framework/nuxt`-ի կողքին՝

```ts
export default defineNuxtConfig({
  modules: ['@momo-framework/nuxt', '@momo-framework/media/nuxt'],
})
```

Առանց Nuxt-ի՝

```ts
import MomoMedia from '@momo-framework/media'
import '@momo-framework/media/styles.css'

app.use(MomoMedia)
```

## Օգտագործում

```vue
<MImageField
  :src="logoUrl"
  :loading="uploading"
  :removing="removing"
  @change="upload"
  @remove="remove"
/>
```

- `MImageField`-ը ցույց է տալիս ընթացիկ պատկերը՝ անկյունում ջնջելու պատկերակով (`remove-label`, `remove` իրադարձություն. հավելվածում հարցրեք ջնջելուց առաջ), ֆայլը վերցնում է կիտի `MFileUpload`-ով (քաշել, ընտրել, `accept`, `maxBytes`), գոտու տակ գրում է, թե ինչու է ֆայլը մերժվել (և ուղարկում `refuse`), բացում է `MImageEditor`-ը և ուղարկում `change`՝ կտրված `File`-ով։ `round`-ը տալիս է շրջան (ավատարներ), `aspect`-ը՝ ֆիքսված ձև, `aspects`-ը՝ ընտրելու ձևեր (`0`-ն պահում է պատկերի ձևը)։
- `MImageEditor`-ը բաց է, քանի դեռ `file`-ը տրված է՝ քաշելը կամ սլաքները տեղաշարժում են, անիվը, մատների սեղմումը, սահիչը կամ գումարածն ու հանածը մասշտաբավորում են. քառորդ պտույտ, հայելային շրջում, վերակայում։ `done`-ը տալիս է `File`, `cancel`-ը փակում է։
- Արդյունքը լռելյայն `image/webp` է և պահում է թափանցիկությունը. `type`-ը փոխում է այն (`image/jpeg`-ը ստանում է սպիտակ ֆոն), `longest`-ը (լռելյայն 2048) սահմանափակում է երկար կողմը, `quality`-ն 0.92 է։
- Երկրաչափությունը սովորական ֆունկցիաներ են (`frameIn`, `moveBy`, `zoomTo`, `turnBy`, `flip`, `areaOf`), իսկ `renderCrop`-ը գծում է տարածքը canvas-ի վրա՝ սեփական խմբագրի համար։
- Տեքստերը հետևում են կիտի լեզվին՝ հայերեն, ռուսերեն, անգլերեն։

Սերվերը ֆայլը պահում է momo-media-ի միջոցով, ինչպես ցանկացած այլ վերբեռնում. դաշտը միայն պատրաստում է այն։

## Storybook

Յուրաքանչյուր կոմպոնենտ իր բոլոր տարբերակներով [Storybook](https://momo-framework.github.io/ui-media/)-ում է։ [Կիտի Storybook](https://momo-framework.github.io/ui/)-ը նույնպես ցույց է տալիս այն կողային վահանակում։

## Սքիլ ԱԲ գործակալների համար

Փաթեթում կա `momo-media` սքիլը `dist/skills/momo-media`-ում։ Կիտի տեղադրիչը այն պատճենում է `.claude/skills` կիտի սքիլի հետ միասին՝

```bash
pnpm exec momo-ui-skills
```

`ImageField`-ի և `ImageEditor`-ի նշումները նրանց կողքին են՝ `src/components`-ում, build-ը կոդից ավելացնում է API-ն։ Կանոնները [SKILLS-STYLE.md](https://gitlab.com/anidzen/design-assets/-/raw/main/SKILLS-STYLE.md)-ում են։

## Մշակում

```bash
pnpm install
pnpm exec playwright install chromium
pnpm lint
pnpm typecheck
pnpm test
pnpm storybook
```

`pnpm test`-ը գործարկում է unit թեստերը և յուրաքանչյուր պատմություն Chromium-ում՝ մատչելիության ստուգմամբ, և ձախողվում է 100%-ից ցածր ծածկույթի դեպքում։

## Լիցենզիա

AGPL-3.0-or-later

---

<div align="center">
  <sub>© 2024 - 2026 Anidzen Labs. Innovation through simplicity.</sub><br/>
  <sub>Built by <a href="https://anidzen.com">anidzen.com</a> and <a href="https://vahe-sargsyan.com/">w33bvGL</a></sub>
</div>
