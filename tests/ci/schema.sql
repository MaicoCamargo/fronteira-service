--
-- PostgreSQL database dump
--


-- Dumped from database version 17.12
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: convencao; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA convencao;


--
-- Name: new_fronteira; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA new_fronteira;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: carro; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.carro (
    id_carro integer NOT NULL,
    placa character varying(255) NOT NULL,
    modelo character varying(255) NOT NULL,
    cor character varying(255),
    ano integer,
    quilometragem integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: carro_id_carro_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.carro_id_carro_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: carro_id_carro_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.carro_id_carro_seq OWNED BY public.carro.id_carro;


--
-- Name: carro; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.carro (
    id_carro integer DEFAULT nextval('public.carro_id_carro_seq'::regclass) NOT NULL,
    placa character varying(255) NOT NULL,
    modelo character varying(255) NOT NULL,
    cor character varying(255),
    ano integer,
    quilometragem integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: carro_id_carro_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.carro_id_carro_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cliente; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cliente (
    id_cliente integer NOT NULL,
    nome character varying(255) NOT NULL,
    telefone character varying(255),
    cpf character varying(255),
    endereco_id integer,
    dh_exclusion timestamp with time zone,
    last_updated timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: cliente_id_cliente_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cliente_id_cliente_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cliente_id_cliente_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cliente_id_cliente_seq OWNED BY public.cliente.id_cliente;


--
-- Name: cliente; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.cliente (
    id_cliente integer DEFAULT nextval('public.cliente_id_cliente_seq'::regclass) NOT NULL,
    nome character varying(255) NOT NULL,
    telefone character varying(255),
    cpf character varying(255),
    endereco_id integer,
    dh_exclusion timestamp with time zone,
    last_updated timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: cliente_carro; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cliente_carro (
    id_cliente_carro integer NOT NULL,
    cliente_id integer,
    carro_id integer,
    dh_exclusion timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone
);


--
-- Name: cliente_carro_id_cliente_carro_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.cliente_carro_id_cliente_carro_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cliente_carro_id_cliente_carro_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.cliente_carro_id_cliente_carro_seq OWNED BY public.cliente_carro.id_cliente_carro;


--
-- Name: cliente_carro; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.cliente_carro (
    id_cliente_carro integer DEFAULT nextval('public.cliente_carro_id_cliente_carro_seq'::regclass) NOT NULL,
    cliente_id integer,
    carro_id integer,
    dh_exclusion timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone
);


--
-- Name: cliente_carro_id_cliente_carro_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.cliente_carro_id_cliente_carro_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cliente_id_cliente_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.cliente_id_cliente_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: endereco; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.endereco (
    id_endereco integer NOT NULL,
    rua character varying(255),
    cidade character varying(255),
    cep character varying(255),
    numero character varying(255),
    complemento character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone
);


--
-- Name: endereco_id_endereco_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.endereco_id_endereco_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: endereco_id_endereco_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.endereco_id_endereco_seq OWNED BY public.endereco.id_endereco;


--
-- Name: endereco; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.endereco (
    id_endereco integer DEFAULT nextval('public.endereco_id_endereco_seq'::regclass) NOT NULL,
    rua character varying(255),
    cidade character varying(255),
    cep character varying(255),
    numero character varying(255),
    complemento character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone
);


--
-- Name: endereco_id_endereco_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.endereco_id_endereco_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: item; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.item (
    id_peca integer NOT NULL,
    nome character varying(255) NOT NULL,
    marca character varying(255),
    valor real,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: peca_id_peca_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.peca_id_peca_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: peca_id_peca_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.peca_id_peca_seq OWNED BY public.item.id_peca;


--
-- Name: item; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.item (
    id_peca integer DEFAULT nextval('public.peca_id_peca_seq'::regclass) NOT NULL,
    nome character varying(255) NOT NULL,
    marca character varying(255),
    valor real,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: knex_migrations_id_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.knex_migrations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.knex_migrations_lock_index_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: mechanic_shop; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.mechanic_shop (
    id_mechanic_shop integer NOT NULL,
    name character varying(80) NOT NULL,
    description character varying(255),
    document character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone,
    endereco_id integer,
    owner_id integer,
    logo text
);


--
-- Name: mechanic_shop_id_mechanic_shop_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.mechanic_shop_id_mechanic_shop_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: mechanic_shop_id_mechanic_shop_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.mechanic_shop_id_mechanic_shop_seq OWNED BY public.mechanic_shop.id_mechanic_shop;


--
-- Name: mechanic_shop; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.mechanic_shop (
    id_mechanic_shop integer DEFAULT nextval('public.mechanic_shop_id_mechanic_shop_seq'::regclass) NOT NULL,
    name character varying(80) NOT NULL,
    description character varying(255),
    document character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone,
    endereco_id integer,
    owner_id integer,
    logo text
);


--
-- Name: mechanic_shop_id_mechanic_shop_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.mechanic_shop_id_mechanic_shop_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: nota_fiscal; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nota_fiscal (
    id_nota integer NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone,
    servico_id integer
);


--
-- Name: nota_fiscal_id_nota_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.nota_fiscal_id_nota_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: nota_fiscal_id_nota_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.nota_fiscal_id_nota_seq OWNED BY public.nota_fiscal.id_nota;


--
-- Name: nota_fiscal; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.nota_fiscal (
    id_nota integer DEFAULT nextval('public.nota_fiscal_id_nota_seq'::regclass) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone,
    servico_id integer
);


--
-- Name: nota_fiscal_id_nota_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.nota_fiscal_id_nota_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: peca_id_peca_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.peca_id_peca_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: position; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."position" (
    id_position integer NOT NULL,
    name character varying(80) NOT NULL,
    description character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: position_id_position_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.position_id_position_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: position_id_position_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.position_id_position_seq OWNED BY public."position".id_position;


--
-- Name: position; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao."position" (
    id_position integer DEFAULT nextval('public.position_id_position_seq'::regclass) NOT NULL,
    name character varying(80) NOT NULL,
    description character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: position_id_position_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.position_id_position_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: profile; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profile (
    id_profile integer NOT NULL,
    username character varying(255) NOT NULL,
    "firstName" character varying(255) NOT NULL,
    "lastName" character varying(255),
    mail character varying(255),
    birthday date,
    nickname character varying(255),
    contact character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: profile_id_profile_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.profile_id_profile_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: profile_id_profile_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.profile_id_profile_seq OWNED BY public.profile.id_profile;


--
-- Name: profile; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.profile (
    id_profile integer DEFAULT nextval('public.profile_id_profile_seq'::regclass) NOT NULL,
    username character varying(255) NOT NULL,
    "firstName" character varying(255) NOT NULL,
    "lastName" character varying(255),
    mail character varying(255),
    birthday date,
    nickname character varying(255),
    contact character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: profile_id_profile_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.profile_id_profile_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: profile_position; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profile_position (
    id_profile_position integer NOT NULL,
    profile_id integer,
    position_id integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: profile_position_id_profile_position_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.profile_position_id_profile_position_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: profile_position_id_profile_position_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.profile_position_id_profile_position_seq OWNED BY public.profile_position.id_profile_position;


--
-- Name: profile_position; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.profile_position (
    id_profile_position integer DEFAULT nextval('public.profile_position_id_profile_position_seq'::regclass) NOT NULL,
    profile_id integer,
    position_id integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: profile_position_id_profile_position_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.profile_position_id_profile_position_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: servico; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.servico (
    id_servico integer NOT NULL,
    descricao text,
    valor real NOT NULL,
    data timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    dh_exclusion timestamp with time zone,
    last_updated timestamp with time zone,
    quilometragem integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    carro_id integer,
    codigo character varying(32)
);


--
-- Name: servico_id_servico_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.servico_id_servico_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: servico_id_servico_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.servico_id_servico_seq OWNED BY public.servico.id_servico;


--
-- Name: servico; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.servico (
    id_servico integer DEFAULT nextval('public.servico_id_servico_seq'::regclass) NOT NULL,
    descricao text,
    valor real NOT NULL,
    data timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    dh_exclusion timestamp with time zone,
    last_updated timestamp with time zone,
    quilometragem integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    carro_id integer,
    codigo character varying(32)
);


--
-- Name: servico_id_servico_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.servico_id_servico_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: servico_mecanico; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.servico_mecanico (
    id_servico_mecanico integer NOT NULL,
    servico_id integer,
    mecanico_id integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: servico_mecanico_id_servico_mecanico_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.servico_mecanico_id_servico_mecanico_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: servico_mecanico_id_servico_mecanico_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.servico_mecanico_id_servico_mecanico_seq OWNED BY public.servico_mecanico.id_servico_mecanico;


--
-- Name: servico_mecanico; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.servico_mecanico (
    id_servico_mecanico integer DEFAULT nextval('public.servico_mecanico_id_servico_mecanico_seq'::regclass) NOT NULL,
    servico_id integer,
    mecanico_id integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: servico_mecanico_id_servico_mecanico_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.servico_mecanico_id_servico_mecanico_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: servico_peca; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.servico_peca (
    id_servico_peca integer NOT NULL,
    servico_id integer,
    peca_id integer,
    quantidade real,
    valor_por_unidade real,
    valor_total real,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: servico_peca_id_servico_peca_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.servico_peca_id_servico_peca_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: servico_peca_id_servico_peca_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.servico_peca_id_servico_peca_seq OWNED BY public.servico_peca.id_servico_peca;


--
-- Name: servico_peca; Type: TABLE; Schema: convencao; Owner: -
--

CREATE TABLE convencao.servico_peca (
    id_servico_peca integer DEFAULT nextval('public.servico_peca_id_servico_peca_seq'::regclass) NOT NULL,
    servico_id integer,
    peca_id integer,
    quantidade real,
    valor_por_unidade real,
    valor_total real,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: servico_peca_id_servico_peca_seq; Type: SEQUENCE; Schema: convencao; Owner: -
--

CREATE SEQUENCE convencao.servico_peca_id_servico_peca_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: carro; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.carro (
    id_carro integer DEFAULT nextval('public.carro_id_carro_seq'::regclass) NOT NULL,
    placa character varying(255) NOT NULL,
    modelo character varying(255) NOT NULL,
    cor character varying(255),
    ano integer,
    quilometragem integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: carro_id_carro_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.carro_id_carro_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cliente; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.cliente (
    id_cliente integer DEFAULT nextval('public.cliente_id_cliente_seq'::regclass) NOT NULL,
    nome character varying(255) NOT NULL,
    telefone character varying(255),
    cpf character varying(255),
    endereco_id integer,
    dh_exclusion timestamp with time zone,
    last_updated timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: cliente_carro; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.cliente_carro (
    id_cliente_carro integer DEFAULT nextval('public.cliente_carro_id_cliente_carro_seq'::regclass) NOT NULL,
    cliente_id integer,
    carro_id integer,
    dh_exclusion timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone
);


--
-- Name: cliente_carro_id_cliente_carro_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.cliente_carro_id_cliente_carro_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: cliente_id_cliente_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.cliente_id_cliente_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: endereco; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.endereco (
    id_endereco integer DEFAULT nextval('public.endereco_id_endereco_seq'::regclass) NOT NULL,
    rua character varying(255),
    cidade character varying(255),
    cep character varying(255),
    numero character varying(255),
    complemento character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone
);


--
-- Name: endereco_id_endereco_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.endereco_id_endereco_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: item; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.item (
    id_peca integer DEFAULT nextval('public.peca_id_peca_seq'::regclass) NOT NULL,
    nome character varying(255) NOT NULL,
    marca character varying(255),
    valor real,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: knex_migrations_id_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.knex_migrations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.knex_migrations_lock_index_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: mechanic_shop; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.mechanic_shop (
    id_mechanic_shop integer NOT NULL,
    name character varying(80) NOT NULL,
    description character varying(255),
    document character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone,
    endereco_id integer,
    owner_id integer,
    logo text
);


--
-- Name: mechanic_shop_id_mechanic_shop_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.mechanic_shop_id_mechanic_shop_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: mechanic_shop_id_mechanic_shop_seq; Type: SEQUENCE OWNED BY; Schema: new_fronteira; Owner: -
--

ALTER SEQUENCE new_fronteira.mechanic_shop_id_mechanic_shop_seq OWNED BY new_fronteira.mechanic_shop.id_mechanic_shop;


--
-- Name: nota_fiscal; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.nota_fiscal (
    id_nota integer DEFAULT nextval('public.nota_fiscal_id_nota_seq'::regclass) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone,
    servico_id integer
);


--
-- Name: nota_fiscal_id_nota_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.nota_fiscal_id_nota_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: peca_id_peca_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.peca_id_peca_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: position; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira."position" (
    id_position integer DEFAULT nextval('public.position_id_position_seq'::regclass) NOT NULL,
    name character varying(80) NOT NULL,
    description character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: position_id_position_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.position_id_position_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: profile; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.profile (
    id_profile integer DEFAULT nextval('public.profile_id_profile_seq'::regclass) NOT NULL,
    username character varying(255) NOT NULL,
    "firstName" character varying(255) NOT NULL,
    "lastName" character varying(255),
    mail character varying(255),
    birthday date,
    nickname character varying(255),
    contact character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: profile_id_profile_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.profile_id_profile_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: profile_position; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.profile_position (
    id_profile_position integer DEFAULT nextval('public.profile_position_id_profile_position_seq'::regclass) NOT NULL,
    profile_id integer,
    position_id integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: profile_position_id_profile_position_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.profile_position_id_profile_position_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: servico; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.servico (
    id_servico integer DEFAULT nextval('public.servico_id_servico_seq'::regclass) NOT NULL,
    descricao text,
    valor real NOT NULL,
    data timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    dh_exclusion timestamp with time zone,
    last_updated timestamp with time zone,
    quilometragem integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    carro_id integer,
    codigo character varying(32)
);


--
-- Name: servico_id_servico_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.servico_id_servico_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: servico_mecanico; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.servico_mecanico (
    id_servico_mecanico integer DEFAULT nextval('public.servico_mecanico_id_servico_mecanico_seq'::regclass) NOT NULL,
    servico_id integer,
    mecanico_id integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: servico_mecanico_id_servico_mecanico_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.servico_mecanico_id_servico_mecanico_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: servico_peca; Type: TABLE; Schema: new_fronteira; Owner: -
--

CREATE TABLE new_fronteira.servico_peca (
    id_servico_peca integer DEFAULT nextval('public.servico_peca_id_servico_peca_seq'::regclass) NOT NULL,
    servico_id integer,
    peca_id integer,
    quantidade real,
    valor_por_unidade real,
    valor_total real,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_updated timestamp with time zone,
    dh_exclusion timestamp with time zone
);


--
-- Name: servico_peca_id_servico_peca_seq; Type: SEQUENCE; Schema: new_fronteira; Owner: -
--

CREATE SEQUENCE new_fronteira.servico_peca_id_servico_peca_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: knex_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.knex_migrations (
    id integer NOT NULL,
    name character varying(255),
    batch integer,
    migration_time timestamp with time zone
);


--
-- Name: knex_migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.knex_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: knex_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.knex_migrations_id_seq OWNED BY public.knex_migrations.id;


--
-- Name: knex_migrations_lock; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.knex_migrations_lock (
    index integer NOT NULL,
    is_locked integer
);


--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.knex_migrations_lock_index_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.knex_migrations_lock_index_seq OWNED BY public.knex_migrations_lock.index;


--
-- Name: mechanic_shop id_mechanic_shop; Type: DEFAULT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.mechanic_shop ALTER COLUMN id_mechanic_shop SET DEFAULT nextval('new_fronteira.mechanic_shop_id_mechanic_shop_seq'::regclass);


--
-- Name: carro id_carro; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carro ALTER COLUMN id_carro SET DEFAULT nextval('public.carro_id_carro_seq'::regclass);


--
-- Name: cliente id_cliente; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente ALTER COLUMN id_cliente SET DEFAULT nextval('public.cliente_id_cliente_seq'::regclass);


--
-- Name: cliente_carro id_cliente_carro; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente_carro ALTER COLUMN id_cliente_carro SET DEFAULT nextval('public.cliente_carro_id_cliente_carro_seq'::regclass);


--
-- Name: endereco id_endereco; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.endereco ALTER COLUMN id_endereco SET DEFAULT nextval('public.endereco_id_endereco_seq'::regclass);


--
-- Name: item id_peca; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.item ALTER COLUMN id_peca SET DEFAULT nextval('public.peca_id_peca_seq'::regclass);


--
-- Name: knex_migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.knex_migrations ALTER COLUMN id SET DEFAULT nextval('public.knex_migrations_id_seq'::regclass);


--
-- Name: knex_migrations_lock index; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.knex_migrations_lock ALTER COLUMN index SET DEFAULT nextval('public.knex_migrations_lock_index_seq'::regclass);


--
-- Name: mechanic_shop id_mechanic_shop; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mechanic_shop ALTER COLUMN id_mechanic_shop SET DEFAULT nextval('public.mechanic_shop_id_mechanic_shop_seq'::regclass);


--
-- Name: nota_fiscal id_nota; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nota_fiscal ALTER COLUMN id_nota SET DEFAULT nextval('public.nota_fiscal_id_nota_seq'::regclass);


--
-- Name: position id_position; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."position" ALTER COLUMN id_position SET DEFAULT nextval('public.position_id_position_seq'::regclass);


--
-- Name: profile id_profile; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile ALTER COLUMN id_profile SET DEFAULT nextval('public.profile_id_profile_seq'::regclass);


--
-- Name: profile_position id_profile_position; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_position ALTER COLUMN id_profile_position SET DEFAULT nextval('public.profile_position_id_profile_position_seq'::regclass);


--
-- Name: servico id_servico; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico ALTER COLUMN id_servico SET DEFAULT nextval('public.servico_id_servico_seq'::regclass);


--
-- Name: servico_mecanico id_servico_mecanico; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico_mecanico ALTER COLUMN id_servico_mecanico SET DEFAULT nextval('public.servico_mecanico_id_servico_mecanico_seq'::regclass);


--
-- Name: servico_peca id_servico_peca; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico_peca ALTER COLUMN id_servico_peca SET DEFAULT nextval('public.servico_peca_id_servico_peca_seq'::regclass);


--
-- Name: carro carro_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.carro
    ADD CONSTRAINT carro_pkey PRIMARY KEY (id_carro);


--
-- Name: cliente_carro cliente_carro_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.cliente_carro
    ADD CONSTRAINT cliente_carro_pkey PRIMARY KEY (id_cliente_carro);


--
-- Name: cliente cliente_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.cliente
    ADD CONSTRAINT cliente_pkey PRIMARY KEY (id_cliente);


--
-- Name: endereco endereco_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.endereco
    ADD CONSTRAINT endereco_pkey PRIMARY KEY (id_endereco);


--
-- Name: item item_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.item
    ADD CONSTRAINT item_pkey PRIMARY KEY (id_peca);


--
-- Name: mechanic_shop mechanic_shop_name_key; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.mechanic_shop
    ADD CONSTRAINT mechanic_shop_name_key UNIQUE (name);


--
-- Name: mechanic_shop mechanic_shop_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.mechanic_shop
    ADD CONSTRAINT mechanic_shop_pkey PRIMARY KEY (id_mechanic_shop);


--
-- Name: nota_fiscal nota_fiscal_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.nota_fiscal
    ADD CONSTRAINT nota_fiscal_pkey PRIMARY KEY (id_nota);


--
-- Name: position position_name_key; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao."position"
    ADD CONSTRAINT position_name_key UNIQUE (name);


--
-- Name: position position_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao."position"
    ADD CONSTRAINT position_pkey PRIMARY KEY (id_position);


--
-- Name: profile profile_mail_key; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.profile
    ADD CONSTRAINT profile_mail_key UNIQUE (mail);


--
-- Name: profile profile_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.profile
    ADD CONSTRAINT profile_pkey PRIMARY KEY (id_profile);


--
-- Name: profile_position profile_position_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.profile_position
    ADD CONSTRAINT profile_position_pkey PRIMARY KEY (id_profile_position);


--
-- Name: profile profile_username_key; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.profile
    ADD CONSTRAINT profile_username_key UNIQUE (username);


--
-- Name: servico servico_codigo_key; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.servico
    ADD CONSTRAINT servico_codigo_key UNIQUE (codigo);


--
-- Name: servico_mecanico servico_mecanico_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.servico_mecanico
    ADD CONSTRAINT servico_mecanico_pkey PRIMARY KEY (id_servico_mecanico);


--
-- Name: servico_peca servico_peca_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.servico_peca
    ADD CONSTRAINT servico_peca_pkey PRIMARY KEY (id_servico_peca);


--
-- Name: servico servico_pkey; Type: CONSTRAINT; Schema: convencao; Owner: -
--

ALTER TABLE ONLY convencao.servico
    ADD CONSTRAINT servico_pkey PRIMARY KEY (id_servico);


--
-- Name: carro carro_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.carro
    ADD CONSTRAINT carro_pkey PRIMARY KEY (id_carro);


--
-- Name: cliente_carro cliente_carro_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.cliente_carro
    ADD CONSTRAINT cliente_carro_pkey PRIMARY KEY (id_cliente_carro);


--
-- Name: cliente cliente_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.cliente
    ADD CONSTRAINT cliente_pkey PRIMARY KEY (id_cliente);


--
-- Name: endereco endereco_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.endereco
    ADD CONSTRAINT endereco_pkey PRIMARY KEY (id_endereco);


--
-- Name: item item_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.item
    ADD CONSTRAINT item_pkey PRIMARY KEY (id_peca);


--
-- Name: mechanic_shop mechanic_shop_name_unique; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.mechanic_shop
    ADD CONSTRAINT mechanic_shop_name_unique UNIQUE (name);


--
-- Name: mechanic_shop mechanic_shop_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.mechanic_shop
    ADD CONSTRAINT mechanic_shop_pkey PRIMARY KEY (id_mechanic_shop);


--
-- Name: nota_fiscal nota_fiscal_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.nota_fiscal
    ADD CONSTRAINT nota_fiscal_pkey PRIMARY KEY (id_nota);


--
-- Name: position position_name_key; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira."position"
    ADD CONSTRAINT position_name_key UNIQUE (name);


--
-- Name: position position_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira."position"
    ADD CONSTRAINT position_pkey PRIMARY KEY (id_position);


--
-- Name: profile profile_mail_key; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.profile
    ADD CONSTRAINT profile_mail_key UNIQUE (mail);


--
-- Name: profile profile_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.profile
    ADD CONSTRAINT profile_pkey PRIMARY KEY (id_profile);


--
-- Name: profile_position profile_position_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.profile_position
    ADD CONSTRAINT profile_position_pkey PRIMARY KEY (id_profile_position);


--
-- Name: profile profile_username_key; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.profile
    ADD CONSTRAINT profile_username_key UNIQUE (username);


--
-- Name: servico servico_codigo_key; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.servico
    ADD CONSTRAINT servico_codigo_key UNIQUE (codigo);


--
-- Name: servico_mecanico servico_mecanico_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.servico_mecanico
    ADD CONSTRAINT servico_mecanico_pkey PRIMARY KEY (id_servico_mecanico);


--
-- Name: servico_peca servico_peca_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.servico_peca
    ADD CONSTRAINT servico_peca_pkey PRIMARY KEY (id_servico_peca);


--
-- Name: servico servico_pkey; Type: CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.servico
    ADD CONSTRAINT servico_pkey PRIMARY KEY (id_servico);


--
-- Name: carro carro_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.carro
    ADD CONSTRAINT carro_pkey PRIMARY KEY (id_carro);


--
-- Name: cliente_carro cliente_carro_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente_carro
    ADD CONSTRAINT cliente_carro_pkey PRIMARY KEY (id_cliente_carro);


--
-- Name: cliente cliente_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT cliente_pkey PRIMARY KEY (id_cliente);


--
-- Name: endereco endereco_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.endereco
    ADD CONSTRAINT endereco_pkey PRIMARY KEY (id_endereco);


--
-- Name: knex_migrations_lock knex_migrations_lock_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.knex_migrations_lock
    ADD CONSTRAINT knex_migrations_lock_pkey PRIMARY KEY (index);


--
-- Name: knex_migrations knex_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.knex_migrations
    ADD CONSTRAINT knex_migrations_pkey PRIMARY KEY (id);


--
-- Name: mechanic_shop mechanic_shop_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mechanic_shop
    ADD CONSTRAINT mechanic_shop_name_unique UNIQUE (name);


--
-- Name: mechanic_shop mechanic_shop_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mechanic_shop
    ADD CONSTRAINT mechanic_shop_pkey PRIMARY KEY (id_mechanic_shop);


--
-- Name: nota_fiscal nota_fiscal_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nota_fiscal
    ADD CONSTRAINT nota_fiscal_pkey PRIMARY KEY (id_nota);


--
-- Name: item peca_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.item
    ADD CONSTRAINT peca_pkey PRIMARY KEY (id_peca);


--
-- Name: position position_name_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."position"
    ADD CONSTRAINT position_name_unique UNIQUE (name);


--
-- Name: position position_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."position"
    ADD CONSTRAINT position_pkey PRIMARY KEY (id_position);


--
-- Name: profile profile_mail_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile
    ADD CONSTRAINT profile_mail_unique UNIQUE (mail);


--
-- Name: profile profile_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile
    ADD CONSTRAINT profile_pkey PRIMARY KEY (id_profile);


--
-- Name: profile_position profile_position_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_position
    ADD CONSTRAINT profile_position_pkey PRIMARY KEY (id_profile_position);


--
-- Name: profile profile_username_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile
    ADD CONSTRAINT profile_username_unique UNIQUE (username);


--
-- Name: servico servico_codigo_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico
    ADD CONSTRAINT servico_codigo_unique UNIQUE (codigo);


--
-- Name: servico_mecanico servico_mecanico_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico_mecanico
    ADD CONSTRAINT servico_mecanico_pkey PRIMARY KEY (id_servico_mecanico);


--
-- Name: servico_peca servico_peca_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico_peca
    ADD CONSTRAINT servico_peca_pkey PRIMARY KEY (id_servico_peca);


--
-- Name: servico servico_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico
    ADD CONSTRAINT servico_pkey PRIMARY KEY (id_servico);


--
-- Name: mechanic_shop mechanic_shop_endereco_id_foreign; Type: FK CONSTRAINT; Schema: new_fronteira; Owner: -
--

ALTER TABLE ONLY new_fronteira.mechanic_shop
    ADD CONSTRAINT mechanic_shop_endereco_id_foreign FOREIGN KEY (endereco_id) REFERENCES new_fronteira.endereco(id_endereco);


--
-- Name: cliente_carro cliente_carro_carro_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente_carro
    ADD CONSTRAINT cliente_carro_carro_id_foreign FOREIGN KEY (carro_id) REFERENCES public.carro(id_carro);


--
-- Name: cliente_carro cliente_carro_cliente_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente_carro
    ADD CONSTRAINT cliente_carro_cliente_id_foreign FOREIGN KEY (cliente_id) REFERENCES public.cliente(id_cliente);


--
-- Name: cliente cliente_endereco_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT cliente_endereco_id_foreign FOREIGN KEY (endereco_id) REFERENCES public.endereco(id_endereco);


--
-- Name: mechanic_shop mechanic_shop_endereco_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mechanic_shop
    ADD CONSTRAINT mechanic_shop_endereco_id_foreign FOREIGN KEY (endereco_id) REFERENCES public.endereco(id_endereco);


--
-- Name: nota_fiscal nota_fiscal_servico_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nota_fiscal
    ADD CONSTRAINT nota_fiscal_servico_id_foreign FOREIGN KEY (servico_id) REFERENCES public.servico(id_servico);


--
-- Name: profile_position profile_position_position_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_position
    ADD CONSTRAINT profile_position_position_id_foreign FOREIGN KEY (position_id) REFERENCES public."position"(id_position);


--
-- Name: profile_position profile_position_profile_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profile_position
    ADD CONSTRAINT profile_position_profile_id_foreign FOREIGN KEY (profile_id) REFERENCES public.profile(id_profile);


--
-- Name: servico servico_carro_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico
    ADD CONSTRAINT servico_carro_id_foreign FOREIGN KEY (carro_id) REFERENCES public.carro(id_carro);


--
-- Name: servico_mecanico servico_mecanico_mecanico_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico_mecanico
    ADD CONSTRAINT servico_mecanico_mecanico_id_foreign FOREIGN KEY (mecanico_id) REFERENCES public.profile(id_profile);


--
-- Name: servico_mecanico servico_mecanico_servico_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico_mecanico
    ADD CONSTRAINT servico_mecanico_servico_id_foreign FOREIGN KEY (servico_id) REFERENCES public.servico(id_servico);


--
-- Name: servico_peca servico_peca_peca_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico_peca
    ADD CONSTRAINT servico_peca_peca_id_foreign FOREIGN KEY (peca_id) REFERENCES public.item(id_peca);


--
-- Name: servico_peca servico_peca_servico_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.servico_peca
    ADD CONSTRAINT servico_peca_servico_id_foreign FOREIGN KEY (servico_id) REFERENCES public.servico(id_servico);


--
-- PostgreSQL database dump complete
--


