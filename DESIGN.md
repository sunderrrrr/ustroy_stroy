---
name: УКЛАД.СТРОЙ
description: Главная с панорамой дома и разбором конструкции по слоям.
colors:
  milk: "#f5f2eb"
  sand: "#e9e1d2"
  wood: "#a18b70"
  olive: "#56604a"
  ink: "#282b25"
  line: "#cec9bc"
typography:
  display:
    fontFamily: 'Commissioner, "Golos Text", sans-serif'
    fontSize: 4.18vw
    fontWeight: 500
    lineHeight: 1.025
  headline:
    fontFamily: 'Commissioner, "Golos Text", sans-serif'
    fontSize: clamp(36px, 4vw, 80px)
    fontWeight: 500
    lineHeight: 1.08
  title:
    fontFamily: 'Commissioner, "Golos Text", sans-serif'
    fontSize: clamp(24px, 2.1vw, 42px)
    fontWeight: 500
    lineHeight: 1.08
  body:
    fontFamily: '"Golos Text", sans-serif'
    fontSize: 100%
    fontWeight: 400
    lineHeight: 1.48
  action:
    fontFamily: '"Golos Text", sans-serif'
    fontSize: clamp(16px, 1.23vw, 21px)
    fontWeight: 500
    lineHeight: 1.48
rounded:
  sheet: 2px
spacing:
  edge: clamp(24px, 4.17vw, 110px)
  gap: clamp(18px, 2vw, 36px)
  showcase: clamp(54px, 6vw, 144px)
  faq: clamp(64px, 7vw, 148px)
components:
  button-primary:
    backgroundColor: "{colors.olive}"
    textColor: "{colors.milk}"
    rounded: "{rounded.sheet}"
    padding: 0 1.4em
    typography: "{typography.action}"
  button-primary-hover:
    backgroundColor: "{colors.ink}"
  button-outline:
    textColor: "{colors.olive}"
    rounded: "{rounded.sheet}"
    padding: 0 1.25em
  button-inverse:
    backgroundColor: "{colors.milk}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
  study:
    textColor: "{colors.olive}"
  layer:
    backgroundColor: "{colors.milk}"
    textColor: "{colors.ink}"
    padding: 0.8em 1em
  layer-selected:
    backgroundColor: "{colors.olive}"
    textColor: "{colors.milk}"
  caption:
    backgroundColor: "{colors.milk}"
    textColor: "{colors.ink}"
    padding: 1em 1.25em
  navigation:
    textColor: "{colors.ink}"
    padding: 12px 0
  favorite:
    backgroundColor: "{colors.milk}"
    rounded: "{rounded.sheet}"
    width: 44px
  plain:
    textColor: "{colors.ink}"
  message:
    textColor: "{colors.ink}"
    padding: 12px
    width: 100%
---

# Design System: УКЛАД.СТРОЙ

## Overview

**Creative North Star: "Дом в разрезе"**

Посетитель видит «Ладогу 120» в саду. На широком экране молочный лист с заголовком занимает левую часть панорамы и оставляет фасад открытым.

При прокрутке кровля, стропила и стены поднимаются по очереди. Ракурс и участок остаются на месте. На том же листе появляется пояснение к выбранной части дома.

**Key Characteristics:**

- Один ракурс для собранного и раскрытого дома.
- Общий левый край шапки, листа и разделов.
- Прямые углы, тонкие линии и оливковые акценты.

## Colors

### Primary

Олива выделяет основное действие и выбранный слой. В разделе о строительстве она служит фоном для молочного текста.

### Neutral

Молочный служит фоном страницы и расчёта, песочный отделяет индивидуальный проект. Графит задаёт основной текст и фон контактов на телефоне. Древесный обозначает границу поля ввода и шкалу стройки, светлая линия разделяет подписи и строки.

## Typography

Commissioner набирает заголовки, названия домов и итоговую стоимость. Golos Text используется для описаний, ставок и управления. Цены набраны табличными цифрами.

### Hierarchy

Заголовок первого экрана занимает две строки. На телефоне его размер меняется от 40 до 62 px. В описании слоя заголовок компактнее. Ширина пояснения на большом экране ограничена 31ch, на телефоне 33ch.

## Layout

Разделы опираются на 12 колонок с общими полями. На широком экране лист занимает 29,25% ширины. До 1120 px навигация сворачивается в меню, до 960 px текст встаёт над сценой, а выбор слоя располагается вдоль её нижнего края. В витрине крупный дом занимает семь колонок слева. До 700 px расчёт переходит под интерьер, а кадр входа располагается над текстом контактов.

## Elevation & Depth

Глубину создаёт разнос частей дома в общем кадре 1672 × 941. У листа и кнопок нет падающей тени. Фокус выделен графитовым контуром 3 px с молочным зазором 4 px.

## Shapes

У фотографий и подписей прямые углы. У листа, основных кнопок и избранного радиус 2 px. Выбранную комплектацию отмечает оливковая линия над фотографией.

## Components

- **Шапка.** При прокрутке остаётся сверху. Наведение подчёркивает ссылку, заполненное сердце обозначает сохранённые дома.
- **Действия.** Основная кнопка при наведении становится графитовой, контурная в шапке получает оливковую заливку, светлая в контактах становится песочной.
- **Конструкция.** Обычная прокрутка вниз раскрывает дом, вверх собирает. Кнопка переключает крайние положения. При `prefers-reduced-motion: reduce` остаётся мгновенное переключение по кнопке без закрепления сцены.
- **Слои.** Четыре кнопки появляются при раскрытии вместо подписи проекта. Выбор приглушает соседние детали. Повторное нажатие или «Все слои» возвращает общий вид.
- **Проект.** Фотография из витрины раскрывается в галерею. Из неё можно перейти к расчёту для того же дома. При отсутствии View Transitions или сокращённом движении переход мгновенный.
- **Комплектация.** Для трёх состояний отделки сохраняется ракурс комнаты. Цена и состав работ меняются при выборе, маска открывает новый снимок за 580 мс.
- **Стройка.** Пять отметок на шкале управляют той же сценой, что и прокрутка. В режиме сокращённого движения или при недостаточной высоте окна остаются кнопки без закрепления кадра.
- **Пожелания.** В диалоге текст можно отредактировать и скопировать. Статус появляется под кнопкой.

## Do's and Don'ts

### Do:

- **Do** Совмещайте слои по исходному кадру 1672 × 941.
- **Do** Сохраняйте доступ к разбору с клавиатуры.

### Don't:

- **Don't** Не перехватывайте прокрутку для управления сценой.
- **Don't** Не перекрывайте фасад вводным текстом.
