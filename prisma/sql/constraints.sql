ALTER TABLE "StationBoxItem" DROP CONSTRAINT IF EXISTS "item_one_parent";
ALTER TABLE "StationBoxItem" ADD CONSTRAINT "item_one_parent"
  CHECK (("boxId" IS NULL) <> ("skidId" IS NULL));
