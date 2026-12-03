declare function save(): Promise<void>;

export async function run(): Promise<void> {
  await save();
  save().then(() => undefined).catch(() => undefined);
}
