-- Buttons hold a list of functions: `functionPublicId` becomes `functionPublicIds`. Audio and beat bars keep theirs.
CREATE FUNCTION pg_temp.upgrade_button_functions(controls jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
BEGIN
  RETURN (
    SELECT coalesce(
      jsonb_agg(
        (control - 'functionPublicId' - 'functionName')
        || CASE WHEN jsonb_typeof(control -> 'functionPublicId') = 'string'
             THEN jsonb_build_object('functionPublicIds', jsonb_build_array(control -> 'functionPublicId'))
             ELSE '{}'::jsonb END
        || CASE WHEN jsonb_typeof(control -> 'children') = 'array'
             THEN jsonb_build_object('children', pg_temp.upgrade_button_functions(control -> 'children'))
             ELSE '{}'::jsonb END
        ORDER BY position
      ),
      '[]'::jsonb
    )
    FROM jsonb_array_elements(controls) WITH ORDINALITY AS entry(control, position)
  );
END;
$$;--> statement-breakpoint
UPDATE "projects" SET "virtual_console" = jsonb_set("virtual_console", '{pages}', (
  SELECT coalesce(
    jsonb_agg(
      page || jsonb_build_object('controls', pg_temp.upgrade_button_functions(coalesce(page -> 'controls', '[]'::jsonb)))
      ORDER BY position
    ),
    '[]'::jsonb
  )
  FROM jsonb_array_elements("virtual_console" -> 'pages') WITH ORDINALITY AS entry(page, position)
)) WHERE jsonb_typeof("virtual_console" -> 'pages') = 'array';--> statement-breakpoint
DROP FUNCTION pg_temp.upgrade_button_functions(jsonb);
