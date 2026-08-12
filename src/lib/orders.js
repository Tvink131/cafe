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
  // Привязываем текущую Push-подписку к заказу
try {
  const registration = await navigator.serviceWorker.ready

  const subscription =
    await registration.pushManager.getSubscription()

  if (subscription) {
    const subscriptionJson = subscription.toJSON()

    const endpoint = subscription.endpoint
    const p256dh = subscriptionJson.keys?.p256dh
    const auth = subscriptionJson.keys?.auth

    if (!p256dh || !auth) {
      console.error('Не удалось получить ключи Push-подписки')
    } else {
      const { data: pushData, error: pushError } = await supabase
        .from('push_subscriptions')
        .upsert(
          {
            cafe_id: 'c29cfac7-29e6-42b2-b3e5-20808682fcb7',
            endpoint,
            p256dh,
            auth,
            order_id: order.id,
          },
          {
            onConflict: 'endpoint',
          }
        )
        .select()
        .single()

      if (pushError) {
        console.error(
          'Ошибка привязки Push:',
          pushError
        )
      } else {
        console.log(
          'Push успешно привязан:',
          pushData
        )
      }
    }
  } else {
    console.log('Push-подписка не найдена')
  }
} catch (error) {
  console.error(
    'Ошибка Push-подписки:',
    error
  )
}

  return order
}