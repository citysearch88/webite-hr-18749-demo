export async function chooseMonth(trigger, period) {
  await trigger.click()
  const picker = trigger.page().getByRole('dialog', {name:'選擇月份', exact:true})
  const [year, month] = period.split('-')
  await picker.getByRole('button', {name:/^\d{4} 年/}).click()
  await picker.getByRole('button', {name:year, exact:true}).click()
  await picker.getByRole('button', {name:Number(month)+' 月', exact:true}).click()
}

export async function chooseDate(trigger, date) {
  await trigger.click()
  const dialog=trigger.page().getByRole('dialog',{name:'選擇日期',exact:true})
  const day=dialog.getByRole('button',{name:date,exact:true})
  if(!await day.count())await chooseMonth(dialog.getByRole('button',{name:'選擇顯示年月'}),date.slice(0,7))
  await day.click()
}
