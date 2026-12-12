-- Carta Rich, Fase 4 (panel admin). Correr una vez en el SQL Editor de Supabase.
-- Storage exige permiso de select para borrar (remove) y para reemplazar archivos.
-- Sin esta policy, borrar una foto vieja no da error pero no borra nada.
-- El bucket ya es público, así que no expone nada nuevo.
create policy "admin select images" on storage.objects
  for select to authenticated using (bucket_id = 'product-images');
