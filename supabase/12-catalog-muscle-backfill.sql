-- Backfill the shared catalog while preserving author-entered muscle descriptions.
begin;
update glowacs.catalog as catalog
set muscles = seed.muscles
from (values
  ('fd2d3708-69ce-4d7c-9ce4-03a455042126'::uuid, 'przedramiona, mięśnie czworoboczne, mięśnie tułowia'),
  ('1144fac9-a912-4a89-b8f9-0c6989b92ae3'::uuid, 'tricepsy'),
  ('01ec00d7-3b46-4137-945c-9792dade7b6c'::uuid, 'mięśnie piersiowe, tricepsy, przednie naramienne, mięśnie brzucha'),
  ('1942538b-c8d4-45ce-9d0a-071971968fdc'::uuid, 'mięśnie piersiowe, tricepsy, przednie naramienne, mięśnie brzucha'),
  ('38405664-5461-46d9-982d-ed1be913b9c2'::uuid, 'dolna część mięśni czworobocznych, najszersze grzbietu'),
  ('560b6bc8-b3c3-42cd-a624-6a0364d733b1'::uuid, 'przednie i boczne naramienne, tricepsy, mięśnie czworoboczne i zębate przednie'),
  ('5af152b1-3464-48e7-bb2a-dec361569aff'::uuid, 'czworogłowe uda, pośladkowe wielkie, przywodziciele uda'),
  ('684b5424-9582-4811-b9c0-ce8d41b1df3c'::uuid, 'bicepsy, mięśnie ramienne, ramienno-promieniowe'),
  ('6d5cad34-fb1f-4932-9e54-8c3485a2009f'::uuid, 'brzuchate i płaszczkowate łydki'),
  ('78f60de6-f9d5-458a-990e-d7bed97d467f'::uuid, 'mięśnie proste i skośne brzucha'),
  ('7989e92b-d057-4fc0-af18-298d7bf88e48'::uuid, 'najszersze grzbietu, tylne naramienne, bicepsy, mięśnie brzucha'),
  ('89b51288-c32f-4428-94fe-7311cf56bb01'::uuid, 'czworogłowe uda, pośladkowe wielkie i średnie, przywodziciele uda'),
  ('8eed4b88-2770-43b9-bfe5-7fb260cdf006'::uuid, 'równoległoboczne, środkowa i dolna część mięśni czworobocznych'),
  ('923ec62a-d8db-429f-a679-7bfe58b6f9f3'::uuid, 'zginacze bioder, mięśnie brzucha, przedramiona'),
  ('a6234e6e-acbf-4985-82b7-642b23c752ab'::uuid, 'najszersze grzbietu, tylne naramienne, bicepsy, mięśnie brzucha'),
  ('aaab4202-3d3a-4cfd-957d-1df0e4eb6a66'::uuid, 'najszersze grzbietu, bicepsy, mięśnie ramienne, przedramiona'),
  ('adc0b898-807b-4c94-8d91-a6d6b352f832'::uuid, 'najszersze grzbietu, równoległoboczne, środkowa część mięśni czworobocznych, tylne naramienne, bicepsy'),
  ('b396bd2c-2bb0-417d-befe-e86e670750e9'::uuid, 'zębate przednie, mięśnie brzucha'),
  ('b641d25b-0712-4ffc-9d1a-61a541665e24'::uuid, 'najszersze grzbietu, równoległoboczne, środkowa część mięśni czworobocznych, tylne naramienne, bicepsy'),
  ('c095e1bc-aaf2-4491-ba25-21bce312f78d'::uuid, 'najszersze grzbietu, bicepsy, mięśnie ramienne, przedramiona'),
  ('c7a4768f-4e8a-4724-87a3-5a90cf59ee2b'::uuid, 'mięśnie piersiowe, tricepsy, przednie naramienne, mięśnie brzucha'),
  ('cbeac1b4-8425-486a-b857-393ed15390a0'::uuid, 'najszersze grzbietu, obłe większe, mięśnie brzucha i pośladki'),
  ('f188995b-dda5-4a0f-b0d6-7741aa41a500'::uuid, 'mięśnie brzucha, pośladki, stabilizatory łopatek'),
  ('f3608ec9-63bc-4001-9d62-57ae2a6fcc29'::uuid, 'przednie i boczne naramienne, tricepsy, mięśnie czworoboczne i zębate przednie'),
  ('f18c7f54-9f15-4b28-b4ca-bb9699b69c8b'::uuid, 'mięśnie piersiowe, najszersze grzbietu, obłe większe, stabilizatory barków i łopatek'),
  ('5563905e-ebe9-4145-8159-3b5f6452246a'::uuid, 'tricepsy, mięśnie piersiowe, przednie naramienne'),
  ('ba7c9b4e-d8d1-41ab-b8a5-827a814f9cd5'::uuid, 'tricepsy, mięśnie piersiowe, przednie naramienne'),
  ('90f756a5-df14-4b8a-8462-3d4b826e4c55'::uuid, 'najszersze grzbietu, obłe większe, mięśnie brzucha i pośladki'),
  ('00afeed3-55cd-4f1e-ac7b-15bf7616dac9'::uuid, 'tricepsy, mięśnie piersiowe, przednie naramienne'),
  ('0aab3816-0c72-452d-aa0f-4bee95615d9c'::uuid, 'najszersze grzbietu, bicepsy, mięśnie ramienne, przedramiona')
) as seed (id, muscles)
where catalog.id = seed.id and btrim(catalog.muscles) = '';
commit;
