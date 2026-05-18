import '../utils/result.dart';

/// Abstract base every use case implements (archit convention).
/// `Type` is the success payload, `Params` the input (use [NoParams] if none).
abstract class UseCase<T, P> {
  Future<Result<T>> call(P params);
}

class NoParams {
  const NoParams();
}
