import { useConfig } from '@momo-framework/ui'

const MESSAGES = {
  en: {
    title: 'Edit image',
    area: 'Crop area: drag it or use the arrow keys, plus and minus zoom',
    zoom: 'Zoom',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    turnLeft: 'Rotate left',
    turnRight: 'Rotate right',
    flipX: 'Flip horizontally',
    flipY: 'Flip vertically',
    reset: 'Reset',
    shape: 'Shape',
    original: 'Original',
    broken: 'This image cannot be opened',
    cancel: 'Cancel',
    apply: 'Apply',
    upload: 'Upload',
    replace: 'Replace',
    remove: 'Remove',
    empty: 'No image',
    tooBig: 'The file is larger than {size}.',
    wrongType: 'This file type does not fit.',
  },
  ru: {
    title: 'Изображение',
    area: 'Кадр: двигайте мышью или стрелками, плюс и минус меняют масштаб',
    zoom: 'Масштаб',
    zoomIn: 'Приблизить',
    zoomOut: 'Отдалить',
    turnLeft: 'Повернуть влево',
    turnRight: 'Повернуть вправо',
    flipX: 'Отразить по горизонтали',
    flipY: 'Отразить по вертикали',
    reset: 'Сбросить',
    shape: 'Пропорции',
    original: 'Как есть',
    broken: 'Изображение не открывается',
    cancel: 'Отмена',
    apply: 'Применить',
    upload: 'Загрузить',
    replace: 'Заменить',
    remove: 'Удалить',
    empty: 'Нет изображения',
    tooBig: 'Файл больше {size}.',
    wrongType: 'Этот тип файла не подходит.',
  },
  hy: {
    title: 'Պատկեր',
    area: 'Կադր․ տեղաշարժեք մկնիկով կամ սլաքներով, պլյուսն ու մինուսը փոխում են մասշտաբը',
    zoom: 'Մասշտաբ',
    zoomIn: 'Մոտեցնել',
    zoomOut: 'Հեռացնել',
    turnLeft: 'Պտտել ձախ',
    turnRight: 'Պտտել աջ',
    flipX: 'Շրջել հորիզոնական',
    flipY: 'Շրջել ուղղահայաց',
    reset: 'Վերակայել',
    shape: 'Համամասնություն',
    original: 'Ինչպես կա',
    broken: 'Պատկերը չի բացվում',
    cancel: 'Չեղարկել',
    apply: 'Կիրառել',
    upload: 'Վերբեռնել',
    replace: 'Փոխարինել',
    remove: 'Ջնջել',
    empty: 'Պատկեր չկա',
    tooBig: 'Ֆայլը {size}-ից մեծ է։',
    wrongType: 'Ֆայլի այս տեսակը չի համապատասխանում։',
  },
}

export type MediaMessage = keyof typeof MESSAGES.en

export function useMediaText(): (key: MediaMessage) => string {
  const config = useConfig()
  return (key) => {
    const language = config.i18n.locale.value.toLowerCase().split('-')[0] as string
    return (Object.hasOwn(MESSAGES, language) ? MESSAGES[language as keyof typeof MESSAGES] : MESSAGES.en)[key]
  }
}
