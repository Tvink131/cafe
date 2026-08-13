import { supabase } from './supabase'

const CAFE_ID = 'e6151934-5ee6-4ed2-88eb-5e0a40d0d4c9'

async function getNextOrderNumber() {
  const { data, error } = await supabase
    .from('orders')
    .select('order_number')
    .eq('cafe_id', CAFE_ID)
    .order('order_number', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    throw error
  }

  return data ? Number(data.order_number) + 1 : 1
}

export async function createOrder({
  tableNumber,
  customerName,
  comment,
  items,
}) {
  const orderNumber = await getNextOrderNumber()

  console.log('НОВЫЙ НОМЕР ЗАКАЗА:', orderNumber)

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      cafe_id: CAFE_ID,
      order_number: orderNumber,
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
    variant_id: item.variant_id || null,
    quantity: item.quantity,
    price: Number(item.price),
  }))

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItems)

  if (itemsError) {
    await supabase
      .from('orders')
      .delete()
      .eq('id', order.id)

    throw itemsError
  }

  return order
}