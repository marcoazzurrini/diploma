import { Schema } from "effect";

// D1 permits 100 parameters per statement. Each inserted row binds three.
export const MAX_BATCH = 30;
export const MAX_BODY = 2_100_000;

const wire = {
  data: Schema.NonEmptyString.check(Schema.isMaxLength(65_536)),
  entryId: Schema.NonEmptyString.check(Schema.isMaxLength(128)),
};

export const PushBody = Schema.Struct({
  entries: Schema.Array(Schema.Struct(wire)).check(
    Schema.isMaxLength(MAX_BATCH)
  ),
});

export const PushReply = Schema.Struct({
  acks: Schema.Array(
    Schema.Struct({ entryId: Schema.String, sequence: Schema.Int })
  ),
});

export const PullReply = Schema.Struct({
  entries: Schema.Array(Schema.Struct({ ...wire, sequence: Schema.Int })),
});
