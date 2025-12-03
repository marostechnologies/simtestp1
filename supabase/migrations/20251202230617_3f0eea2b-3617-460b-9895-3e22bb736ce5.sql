-- Tabla de categorías/temas
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabla de preguntas
CREATE TABLE public.questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  text TEXT NOT NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabla de opciones de respuesta
CREATE TABLE public.options (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question_id UUID REFERENCES public.questions(id) ON DELETE CASCADE NOT NULL,
  text TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabla de configuración de exámenes
CREATE TABLE public.exam_configs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category_ids UUID[] NOT NULL DEFAULT '{}',
  question_count INTEGER NOT NULL DEFAULT 10,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_configs ENABLE ROW LEVEL SECURITY;

-- Políticas públicas de lectura (para el simulador público)
CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Anyone can view questions" ON public.questions FOR SELECT USING (true);
CREATE POLICY "Anyone can view options" ON public.options FOR SELECT USING (true);
CREATE POLICY "Anyone can view exam configs" ON public.exam_configs FOR SELECT USING (true);

-- Políticas públicas de escritura (temporalmente públicas - en producción usar autenticación)
CREATE POLICY "Anyone can insert categories" ON public.categories FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update categories" ON public.categories FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete categories" ON public.categories FOR DELETE USING (true);

CREATE POLICY "Anyone can insert questions" ON public.questions FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update questions" ON public.questions FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete questions" ON public.questions FOR DELETE USING (true);

CREATE POLICY "Anyone can insert options" ON public.options FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update options" ON public.options FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete options" ON public.options FOR DELETE USING (true);

CREATE POLICY "Anyone can insert exam configs" ON public.exam_configs FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update exam configs" ON public.exam_configs FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete exam configs" ON public.exam_configs FOR DELETE USING (true);

-- Insertar datos de demostración
INSERT INTO public.categories (id, name, description) VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Matemáticas', 'Álgebra, geometría y cálculo'),
  ('22222222-2222-2222-2222-222222222222', 'Historia', 'Historia universal y nacional'),
  ('33333333-3333-3333-3333-333333333333', 'Ciencias', 'Física, química y biología');

-- Insertar preguntas de ejemplo
INSERT INTO public.questions (id, text, category_id) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '¿Cuál es el resultado de 2 + 2?', '11111111-1111-1111-1111-111111111111'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '¿Cuál es la raíz cuadrada de 144?', '11111111-1111-1111-1111-111111111111'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '¿En qué año comenzó la Segunda Guerra Mundial?', '22222222-2222-2222-2222-222222222222'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', '¿Cuál es el símbolo químico del oro?', '33333333-3333-3333-3333-333333333333'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '¿Cuántos planetas tiene el sistema solar?', '33333333-3333-3333-3333-333333333333');

-- Insertar opciones
INSERT INTO public.options (question_id, text, is_correct) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '3', false),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '4', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '5', false),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '6', false),
  
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '10', false),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11', false),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '12', true),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '14', false),
  
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '1935', false),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '1939', true),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '1941', false),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '1945', false),
  
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Ag', false),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Au', true),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Fe', false),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Cu', false),
  
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '7', false),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '8', true),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '9', false),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '10', false);

-- Insertar configuración de examen
INSERT INTO public.exam_configs (name, category_ids, question_count, is_active) VALUES
  ('Examen General', ARRAY['11111111-1111-1111-1111-111111111111'::uuid, '22222222-2222-2222-2222-222222222222'::uuid, '33333333-3333-3333-3333-333333333333'::uuid], 5, true);