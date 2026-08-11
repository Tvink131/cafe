<script setup>
import { onMounted, ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ShoppingCart, Plus } from 'lucide-vue-next'

import { getCategories, getMenuItems } from '../lib/menu'
import { useCartStore } from '../stores/cart'

const { locale, t } = useI18n()
const cart = useCartStore()

const categories = ref([])
const items = ref([])
const selectedCategory = ref(null)
const loading = ref(true)
const error = ref(null)

const languageField = (item, field) => {
  return item[`${field}_${locale.value}`] || item[`${field}_ru`]
}

const filteredItems = computed(() => {
  if (!selectedCategory.value) {
    return items.value
  }

  return items.value.filter(
    item => item.category_id === selectedCategory.value
  )
})

function addToCart(item) {
  cart.addItem(item)
  console.log('Добавлено в корзину:', item.name_ru)
  console.log('Корзина:', cart.items)
}

onMounted(async () => {
  try {
    categories.value = await getCategories()
    items.value = await getMenuItems()
  } catch (err) {
    console.error(err)
    error.value = 'Не удалось загрузить меню'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="min-h-screen bg-neutral-950 text-white">
    
    <!-- Верхняя панель -->
    <header class="sticky top-0 z-50 border-b border-neutral-800 bg-neutral-950/95 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">

        <h1 class="text-2xl font-bold">
          Cafe
        </h1>

        <!-- Корзина -->
        <router-link
          to="/cart"
          class="relative flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-medium text-black transition hover:scale-105"
        >
          <ShoppingCart :size="20" />

          <span>
            <span>
  {{ t('common.cart') }}
</span>
          </span>

          <span
            v-if="cart.totalQuantity > 0"
            class="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white"
          >
            {{ cart.totalQuantity }}
          </span>
        </router-link>

      </div>
    </header>

    <div class="mx-auto max-w-6xl px-5 py-8">

      <div v-if="loading" class="py-20 text-center">
        {{ t('menu.loading') }}...
      </div>

      <div v-else-if="error" class="py-20 text-center text-red-400">
        {{ error }}
      </div>

      <template v-else>

        <!-- Категории -->
        <div class="mb-8 flex gap-3 overflow-x-auto pb-2">

          <button
            @click="selectedCategory = null"
            class="shrink-0 rounded-xl px-5 py-3 transition"
            :class="
              selectedCategory === null
                ? 'bg-white text-black'
                : 'bg-neutral-800 text-white hover:bg-neutral-700'
            "
          >
            {{ t('common.all') }}
          </button>

          <button
            v-for="category in categories"
            :key="category.id"
            @click="selectedCategory = category.id"
            class="shrink-0 rounded-xl px-5 py-3 transition"
            :class="
              selectedCategory === category.id
                ? 'bg-white text-black'
                : 'bg-neutral-800 text-white hover:bg-neutral-700'
            "
          >
            {{ languageField(category, 'name') }}
          </button>

        </div>

        <!-- Блюда -->
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

         <article
  v-for="item in filteredItems"
  :key="item.id"
  class="flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900"
>

           <div class="h-64 w-full overflow-hidden bg-neutral-800">
  <img
    v-if="item.image_url"
    :src="item.image_url"
    :alt="languageField(item, 'name')"
    class="h-full w-full object-cover"
  />

  <div
    v-else
    class="flex h-full items-center justify-center text-neutral-500"
  >
    {{ t('menu.photo') }}
  </div>
</div>

           <div class="flex flex-1 flex-col p-5">

             <h2
  class="break-words text-xl font-semibold"
  style="overflow-wrap: anywhere;"
>
  {{ languageField(item, 'name') }}
</h2>

         <p
  class="mt-2 line-clamp-2 min-h-10 break-words text-sm text-neutral-400"
  style="overflow-wrap: anywhere;"
>
  {{ languageField(item, 'description') }}
</p>

             <div class="mt-auto flex items-center justify-between gap-3 pt-5">

                <span class="text-lg font-bold">
                 {{ Number(item.price).toLocaleString() }} {{ t('common.currency') }}
                </span>

                <button
                  @click="addToCart(item)"
                  class="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-medium text-black transition hover:scale-105 active:scale-95"
                >
                  <Plus :size="18" />
                  {{ t('common.add') }}
                </button>

              </div>

            </div>

          </article>

        </div>

      </template>

    </div>

  </main>
</template>