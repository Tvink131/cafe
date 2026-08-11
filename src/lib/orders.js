import { supabase } from './supabase'

export async function createOrder({
  tableNumber,
  customerName,
  comment,
  items,
}) {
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

  const orderItems = items.map(item => ({
    order_id: order.id,
    menu_item_id: item.id,
    quantity: item.quantity,
    price: Number(item.price),
  }))

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItems)

  if (itemsError) {
    // Если товары не записались, удаляем созданный заказ
    await supabase
      .from('orders')
      .delete()
      .eq('id', order.id)

    throw itemsError
  }

  return order
}