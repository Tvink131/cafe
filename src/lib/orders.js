import { supabase } from './supabase'

export async function createOrder({
  tableNumber,
  customerName,
  comment,
  items,
}) {
  // Создаём заказ
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      cafe_id: 'c29cfac7-29e6-42b2-b3e5-20808682fcb7',
      table_number: Number(tableNumber),
      customer_name: customerName.trim(),
      comment: comment?.trim() || null,
    })
    .select()
    .single()

  if (orderError) {
    throw orderError
  }

  // Создаём товары заказа
  const orderItems = items.map((item) => ({
    order_id: order.id,
    menu_item_id: item.id,
    quantity: item.quantity,
    price: Number(item.price),
  }))

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItems)

  if (itemsError) {
    // Если товары не записались — удаляем заказ
    await supabase
      .from('orders')
      .delete()
      .eq('id', order.id)

    throw itemsError
  }

  // Привязываем текущую Push-подписку к заказу
  try {
    const registration = await navigator.serviceWorker.ready

    const subscription =
      await registration.pushManager.getSubscription()

    if (subscription) {
      const endpoint = subscription.endpoint

      console.log(
        'Текущий Push endpoint:',
        endpoint
      )

      const { error: pushError } = await supabase
        .from('push_subscriptions')
        .update({
          order_id: order.id,
        })
        .eq('endpoint', endpoint)

      if (pushError) {
        console.error(
          'Не удалось привязать Push к заказу:',
          pushError
        )
      } else {
        console.log(
          'Push привязан к заказу:',
          order.id
        )
      }
    } else {
      console.log(
        'Push-подписка не найдена'
      )
    }
  } catch (error) {
    console.error(
      'Ошибка получения Push-подписки:',
      error
    )
  }

  return order
}