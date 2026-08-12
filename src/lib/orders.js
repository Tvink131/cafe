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

  if (!subscription) {
    console.log('Push-подписка не найдена')
  } else {
    const subscriptionJson = subscription.toJSON()

    const { data, error } = await supabase
      .from('push_subscriptions')
      .upsert(
        {
          cafe_id: 'c29cfac7-29e6-42b2-b3e5-20808682fcb7',
          endpoint: subscription.endpoint,
          p256dh: subscriptionJson.keys?.p256dh,
          auth: subscriptionJson.keys?.auth,
          order_id: order.id,
        },
        {
          onConflict: 'endpoint',
        }
      )
      .select('id, endpoint, order_id')
      .single()

    if (error) {
      console.error(
        'ОШИБКА ПРИВЯЗКИ PUSH:',
        error
      )
    } else {
      console.log(
        'PUSH РЕАЛЬНО ПРИВЯЗАН:',
        data
      )
    }
  }
} catch (error) {
  console.error(
    'ОШИБКА PUSH:',
    error
  )
}

  return order
}