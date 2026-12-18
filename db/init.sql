BEGIN;

CREATE TABLE car_model (
  model_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  brand varchar(60) NOT NULL,
  model_name varchar(80) NOT NULL,
  generation varchar(40) NOT NULL,
  UNIQUE (brand, model_name, generation)
);

CREATE TABLE car (
  car_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  model_id bigint NOT NULL REFERENCES car_model ON DELETE RESTRICT,
  vin varchar(17) NOT NULL UNIQUE CHECK (char_length(vin) = 17),
  production_year smallint NOT NULL CHECK (production_year BETWEEN 1886 AND 2100),
  color varchar(40) NOT NULL,
  asking_price numeric(12,2) NOT NULL CHECK (asking_price > 0),
  status varchar(16) NOT NULL CHECK (status IN ('available', 'reserved', 'sold'))
);

CREATE TABLE customer (
  customer_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name varchar(150) NOT NULL,
  phone varchar(30) NOT NULL,
  email varchar(254)
);

CREATE TABLE manager (
  manager_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  employee_no varchar(30) NOT NULL UNIQUE,
  full_name varchar(150) NOT NULL,
  active boolean NOT NULL
);

CREATE TABLE sale (
  sale_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  car_id bigint NOT NULL UNIQUE REFERENCES car ON DELETE RESTRICT,
  customer_id bigint NOT NULL REFERENCES customer ON DELETE RESTRICT,
  manager_id bigint NOT NULL REFERENCES manager ON DELETE RESTRICT,
  contract_no varchar(30) NOT NULL UNIQUE,
  sale_date date NOT NULL,
  agreed_price numeric(12,2) NOT NULL CHECK (agreed_price > 0),
  status varchar(16) NOT NULL CHECK (status IN ('open', 'closed'))
);

CREATE TABLE payment (
  payment_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  sale_id bigint NOT NULL REFERENCES sale ON DELETE RESTRICT,
  paid_on date NOT NULL,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  method varchar(16) NOT NULL CHECK (method IN ('cash', 'card', 'transfer')),
  receipt_no varchar(40) NOT NULL UNIQUE
);

COMMIT;
