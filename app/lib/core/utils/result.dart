import '../errors/failures.dart';

/// A tiny `Either`-style result so the domain never throws across layers.
/// `Ok` holds a value; `Err` holds a [Failure].
sealed class Result<T> {
  const Result();

  R fold<R>(R Function(Failure failure) onErr, R Function(T value) onOk);

  bool get isOk => this is Ok<T>;
}

class Ok<T> extends Result<T> {
  const Ok(this.value);
  final T value;

  @override
  R fold<R>(R Function(Failure failure) onErr, R Function(T value) onOk) =>
      onOk(value);
}

class Err<T> extends Result<T> {
  const Err(this.failure);
  final Failure failure;

  @override
  R fold<R>(R Function(Failure failure) onErr, R Function(T value) onOk) =>
      onErr(failure);
}
