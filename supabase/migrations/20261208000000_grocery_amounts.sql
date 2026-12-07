-- Grocery list: the user can change how much to buy ("2 kg" instead of the calculated "about 1.4 kg"),
-- for planned ingredients and for items they typed. Optional; null means "use the calculated amount".
-- Row-level security on grocery_items is unchanged (owner-only); this only adds a column and lets the
-- owner write it. The item name (custom_label) stays read-only once added.

alter table public.grocery_items
  add column amount text check (amount is null or (char_length(btrim(amount)) between 1 and 40 and amount = btrim(amount)));

grant insert (amount) on public.grocery_items to authenticated;
grant update (amount) on public.grocery_items to authenticated;
