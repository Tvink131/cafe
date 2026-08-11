<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  ArrowRight,
  Utensils,
  Languages,
  ChevronDown,
  ShieldCheck,
} from 'lucide-vue-next'

const { locale, t } = useI18n()

const languages = [
  { code: 'ru', label: 'RU' },
  { code: 'uz', label: 'UZ' },
  { code: 'en', label: 'EN' },
]

const content = {
  ru: {
    welcome: 'Добро пожаловать',
    subtitle: 'Выберите блюда из меню и оформите заказ прямо со своего столика.',
    menu: 'Открыть меню',
    popular: 'Всё меню',
  },

  uz: {
    welcome: 'Xush kelibsiz',
    subtitle: 'Menyudan taomlarni tanlang va buyurtmangizni stolingizdan turib bering.',
    menu: 'Menyuni ochish',
    popular: 'Barcha menyu',
  },

  en: {
    welcome: 'Welcome',
    subtitle: 'Choose your dishes and place your order right from your table.',
    menu: 'Open menu',
    popular: 'Full menu',
  },
}

const currentContent = computed(() => {
  return content[locale.value] || content.ru
})

function changeLanguage(language) {
  locale.value = language
  localStorage.setItem('locale', language)
}
</script>

<template>
  <main class="min-h-screen bg-neutral-950 text-white">

    <!-- Верхняя панель -->
    <header class="absolute left-0 right-0 top-0 z-50">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">

        <!-- Логотип -->
        <div class="flex items-center gap-3">

          <div
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-black"
          >
            <Utensils :size="21" />
          </div>

          <span class="text-lg font-bold">
            Cafe
          </span>

        </div>

       <div class="flex items-center gap-2">

  <!-- Админка -->
<router-link
  to="/admin"
  class="flex h-10 items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/80 px-3 text-sm font-medium text-neutral-400 backdrop-blur transition hover:border-neutral-600 hover:text-white"
>
  <ShieldCheck :size="18" />
  <span>Admin</span>
</router-link>

  <!-- Язык -->
  <div
    class="flex h-10 items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/80 px-3 backdrop-blur"
  >
    <Languages
      :size="17"
      class="text-neutral-400"
    />

    <select
      :value="locale"
      @change="changeLanguage($event.target.value)"
      class="cursor-pointer appearance-none bg-transparent pr-5 text-sm font-medium outline-none"
    >
      <option
        v-for="language in languages"
        :key="language.code"
        :value="language.code"
        class="bg-neutral-900"
      >
        {{ language.label }}
      </option>
    </select>

    <ChevronDown
      :size="15"
      class="pointer-events-none -ml-5 text-neutral-500"
    />
  </div>

</div>

      </div>
    </header>


    <!-- Главный экран -->
    <section
      class="relative flex min-h-screen items-center overflow-hidden px-5 py-24"
    >

      <!-- Декоративное свечение -->
      <div
        class="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.035] blur-3xl"
      />

      <div
        class="relative mx-auto w-full max-w-3xl text-center"
      >

        <!-- Иконка -->
        <div
          class="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-[2rem] border border-neutral-800 bg-neutral-900 shadow-2xl"
        >
          <Utensils
            :size="42"
            stroke-width="1.5"
          />
        </div>


        <!-- Название кафе -->
        <p
          class="mb-4 text-sm font-medium uppercase tracking-[0.25em] text-neutral-500"
        >
          Тестовое кафе
        </p>


        <!-- Заголовок -->
        <h1
          class="text-4xl font-bold tracking-tight sm:text-6xl"
        >
          {{ currentContent.welcome }}
        </h1>


        <!-- Описание -->
        <p
          class="mx-auto mt-6 max-w-xl text-base leading-7 text-neutral-400 sm:text-lg"
        >
          {{ currentContent.subtitle }}
        </p>


        <!-- Кнопка -->
        <router-link
          to="/menu"
          class="group mx-auto mt-9 flex w-full max-w-sm items-center justify-center gap-3 rounded-2xl bg-white px-6 py-4 text-base font-semibold text-black shadow-xl transition duration-300 hover:scale-[1.02] hover:bg-neutral-200 active:scale-[0.98] sm:w-auto"
        >
          {{ currentContent.menu }}

          <ArrowRight
            :size="20"
            class="transition-transform duration-300 group-hover:translate-x-1"
          />
        </router-link>


        <!-- Маленькая подпись -->
        <p class="mt-5 text-xs text-neutral-600">
          {{ currentContent.popular }}
        </p>

      </div>

    </section>

  </main>
</template>